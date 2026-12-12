import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import type { AuditRule, Severity } from '../schemas/audit-rule.js';
import {
  isIgnored,
  loadConfigAllowedRules,
  parseIgnoreDirectives
} from './ignore.js';
import { getAuditRuleMap } from './rules.js';

export interface AuditFinding {
  ruleId: string;
  ruleName: string;
  severity: Severity;
  category: AuditRule['category'];
  file: string;
  line: number;
  snippet: string;
  why: string;
  fix: string;
}

export interface AuditReport {
  target: string;
  filesScanned: number;
  suppressedCount: number;
  findings: AuditFinding[];
  warnings: string[];
  summary: {
    high: number;
    medium: number;
    low: number;
    total: number;
  };
}

interface RawMatch {
  ruleId: string;
  line: number;
  snippet: string;
  detail?: string;
}

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  'coverage',
  '.venv'
]);

const SUPPORTED_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
  '.css',
  '.scss',
  '.mdx'
]);

const MARKUP_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
  '.mdx'
]);

const STYLE_EXTENSIONS = new Set(['.css', '.scss']);

function trimSnippet(line: string, maxLen = 110): string {
  const clean = line.trim().replace(/\s+/g, ' ');
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

function isCommentLine(line: string): boolean {
  const t = line.trim();
  return (
    t.startsWith('//') ||
    t.startsWith('/*') ||
    t.startsWith('*') ||
    t.startsWith('<!--') ||
    t.startsWith('{/*')
  );
}

// 1. Unprompted purple-to-blue gradients
function detectPurpleBlueGradient(lines: string[]): RawMatch[] {
  const matches: RawMatch[] = [];
  const twPurple = /\b(?:from|via|to)-(?:purple|violet|fuchsia|indigo)-(?:[1-9]00)\b/i;
  const twBlue = /\b(?:from|via|to)-(?:blue|cyan|sky|indigo)-(?:[1-9]00)\b/i;
  const twGrad = /\bbg-(?:gradient|linear)-to-[a-z]+\b/i;

  const cssPurpleHex =
    /#(?:6366f1|4f46e5|7c3aed|8b5cf6|9333ea|a855f7|c026d3|6d28d9|5b21b6|7e22ce|667eea|764ba2)\b|\b(?:purple|blueviolet|indigo|mediumpurple|rebeccapurple)\b/i;
  const cssBlueHex =
    /#(?:3b82f6|2563eb|1d4ed8|06b6d4|0ea5e9|38bdf8|60a5fa|0284c7|4facfe|00f2fe)\b|\b(?:blue|royalblue|dodgerblue|deepskyblue|cyan)\b/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    if (twGrad.test(line) && twPurple.test(line) && twBlue.test(line)) {
      const purpleMatch = line.match(twPurple)?.[0] ?? '';
      const blueMatch = line.match(twBlue)?.[0] ?? '';
      if (purpleMatch !== blueMatch) {
        matches.push({
          ruleId: 'unprompted-purple-blue-gradient',
          line: i + 1,
          snippet: trimSnippet(line)
        });
        continue;
      }
    }

    if (/(?:linear|radial|conic)-gradient\(/i.test(line)) {
      const windowText = [lines[i], lines[i + 1] ?? '', lines[i + 2] ?? ''].join(' ');
      if (cssPurpleHex.test(windowText) && cssBlueHex.test(windowText)) {
        matches.push({
          ruleId: 'unprompted-purple-blue-gradient',
          line: i + 1,
          snippet: trimSnippet(line)
        });
      }
    }
  }
  return matches;
}

// 2. Gradient-clipped headline text
function detectGradientHeadlineText(lines: string[], ext: string): RawMatch[] {
  const matches: RawMatch[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    if (
      /\bbg-clip-text\b/.test(line) &&
      (/\btext-transparent\b/.test(line) || /\b(?:from|to)-/.test(line))
    ) {
      const context = [lines[i - 1] ?? '', line, lines[i + 1] ?? ''].join(' ');
      if (/<h[1-4]\b|heading|title|hero|display/i.test(context)) {
        matches.push({
          ruleId: 'gradient-headline-text',
          line: i + 1,
          snippet: trimSnippet(line)
        });
      }
    }

    if (
      (STYLE_EXTENSIONS.has(ext) || ext === '.html' || ext === '.vue' || ext === '.svelte') &&
      /(?:-webkit-)?background-clip\s*:\s*text/i.test(line)
    ) {
      matches.push({
        ruleId: 'gradient-headline-text',
        line: i + 1,
        snippet: trimSnippet(line)
      });
    }
  }
  return matches;
}

function countStaticArrayElements(content: string, openBracketIndex: number): number {
  let i = openBracketIndex + 1;
  const len = content.length;
  let depth = 1;
  let count = 0;
  let hasContentInSlot = false;

  while (i < len && depth > 0) {
    const ch = content[i]!;
    if (ch === '"' || ch === "'" || ch === '`') {
      if (depth === 1) hasContentInSlot = true;
      const quote = ch;
      i++;
      while (i < len && content[i] !== quote) {
        if (content[i] === '\\' && i + 1 < len) i += 2;
        else i++;
      }
      i++;
      continue;
    }
    if (ch === '/' && content[i + 1] === '/') {
      const nl = content.indexOf('\n', i + 2);
      i = nl === -1 ? len : nl + 1;
      continue;
    }
    if (ch === '/' && content[i + 1] === '*') {
      const end = content.indexOf('*/', i + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }
    if (ch === '[' || ch === '{' || ch === '(') {
      if (depth === 1) hasContentInSlot = true;
      depth++;
    } else if (ch === ']' || ch === '}' || ch === ')') {
      depth--;
      if (depth === 0) {
        if (hasContentInSlot) count++;
        break;
      }
    } else if (ch === ',' && depth === 1) {
      if (hasContentInSlot) count++;
      hasContentInSlot = false;
    } else if (!/\s/.test(ch) && depth === 1) {
      hasContentInSlot = true;
    }
    i++;
  }
  return count;
}

function findStaticArrayLengths(content: string): Map<string, number> {
  const lengths = new Map<string, number>();
  const declRegex =
    /\b(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)(?:\s*:[^=]+)?\s*=\s*\[/g;
  let m: RegExpExecArray | null;
  while ((m = declRegex.exec(content)) !== null) {
    const name = m[1]!;
    const bracketIndex = m.index + m[0].length - 1;
    lengths.set(name, countStaticArrayElements(content, bracketIndex));
  }
  return lengths;
}

// 3. Identical three-card feature row
function detectIdenticalThreeCardRow(content: string, lines: string[], ext: string): RawMatch[] {
  if (!MARKUP_EXTENSIONS.has(ext) || ext === '.mdx') return [];
  const matches: RawMatch[] = [];
  const staticArrayLengths = findStaticArrayLengths(content);
  const nonFeatureListName =
    /^(?:products?|catalog|items?list|posts?|articles?|blogs?|plans?|tiers?|pricing|members?|team|orders?|photos?|gallery|images?|videos?|books?|movies?|tracks?|albums?|dishes?|recipes?)$/i;

  const gridLineRegex =
    /(?:grid-cols-3|features-grid|feature-cards|three-cards|repeat\(\s*3\s*,)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;
    if (!gridLineRegex.test(line)) continue;

    // Exclude genuine pricing tiers or explicit menu/comparison tables
    if (/pricing|tier|plan|menu-columns|comparison/i.test(line)) continue;

    // Inspect the children inside the grid block for 3 uniform cards
    const blockLines = lines.slice(i + 1, Math.min(lines.length, i + 55));
    const blockText = blockLines.join('\n');

    const cardTagMatches = blockText.match(
      /<(?:div|article|li)\b[^>]*class(?:Name)?=["'][^"']*(?:\bcard\b|\bfeature(?:-[a-z]+)?\b|\bp-[4-8]\b|\brounded-)[^"']*["'][^>]*>/gi
    );
    const headingCount = (blockText.match(/<h[2-4]\b/gi) ?? []).length;
    const paraCount = (blockText.match(/<p\b/gi) ?? []).length;

    // Detect JSX/TSX uniform cards rendered via .map() ONLY when the source array is visibly 3 static feature items
    const mapCallMatch = blockText.match(/([A-Za-z_$][A-Za-z0-9_$]*)\s*\.map\s*\(/);
    if (mapCallMatch && mapCallMatch[1]) {
      const arrayName = mapCallMatch[1];
      const staticCount = staticArrayLengths.get(arrayName);
      const hasCardTemplate =
        /<(?:div|article|li)\b[^>]*class(?:Name)?=["'][^"']*(?:\bcard\b|\bfeature(?:-[a-z]+)?\b|\bp-[4-8]\b|\brounded-)[^"']*["'][^>]*>/i.test(
          blockText
        );
      if (
        staticCount === 3 &&
        !nonFeatureListName.test(arrayName) &&
        hasCardTemplate &&
        headingCount >= 1 &&
        paraCount >= 1
      ) {
        matches.push({
          ruleId: 'identical-three-card-row',
          line: i + 1,
          snippet: `${trimSnippet(line)} (3 static items in "${arrayName}" rendered via .map())`
        });
        continue;
      }
    }

    if ((cardTagMatches?.length ?? 0) === 3 && headingCount === 3 && paraCount >= 3) {
      // Check whether the 3 opening tags have identical class strings (strong signal of cloned cards)
      const classStrings = (cardTagMatches ?? []).map((tag) => {
        const m = tag.match(/class(?:Name)?=["']([^"']+)["']/i);
        return m ? m[1] : '';
      });
      const uniqueClasses = new Set(classStrings);
      if (uniqueClasses.size === 1) {
        matches.push({
          ruleId: 'identical-three-card-row',
          line: i + 1,
          snippet: trimSnippet(line)
        });
      }
    }
  }

  // Also catch explicit CSS 3-column feature-grid class referenced in HTML if inline class wasn't grid-cols-3
  if (matches.length === 0 && /class(?:Name)?=["'][^"']*\bfeatures\b[^"']*["']/i.test(content)) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      if (!/class(?:Name)?=["'][^"']*\bfeatures\b[^"']*["']/i.test(line)) continue;
      const blockText = lines.slice(i, Math.min(lines.length, i + 45)).join('\n');
      const cardMatches = blockText.match(/<(?:div|article)\b[^>]*class(?:Name)?=["'][^"']*\bfeature-card\b[^"']*["']/gi);
      if ((cardMatches?.length ?? 0) === 3) {
        matches.push({
          ruleId: 'identical-three-card-row',
          line: i + 1,
          snippet: trimSnippet(line)
        });
      }
    }
  }

  return matches;
}

// 4. Emoji used as UI icon
function detectEmojiAsUiIcon(lines: string[], ext: string): RawMatch[] {
  if (!MARKUP_EXTENSIONS.has(ext) || ext === '.mdx') return [];
  const matches: RawMatch[] = [];

  // Match Unicode Emoji_Presentation pictographs or text-default symbols explicitly using emoji variation selector (\uFE0F).
  // Plain typographic ticks/symbols like ✓ (U+2713), ✔ (U+2714), ✕ (U+2715) without \uFE0F are NOT flagged.
  const uiEmojiRegex = /(?:\p{Emoji_Presentation}|[\u{2600}-\u{27BF}]\uFE0F)/u;
  const uiChromeTagRegex =
    /<(?:button|a|h[1-4]|nav|li|span|div)\b[^>]*>[^<]*(?:\p{Emoji_Presentation}|[\u{2600}-\u{27BF}]\uFE0F)/u;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;
    if (/data-user-content|chat-reaction|emoji-picker/i.test(line)) continue;

    if (uiChromeTagRegex.test(line)) {
      matches.push({
        ruleId: 'emoji-as-ui-icon',
        line: i + 1,
        snippet: trimSnippet(line)
      });
    } else if (
      uiEmojiRegex.test(line) &&
      i > 0 &&
      /<(?:button|a|h[1-4]|span[^>]*icon|div[^>]*icon)\b/i.test(lines[i - 1] ?? '')
    ) {
      matches.push({
        ruleId: 'emoji-as-ui-icon',
        line: i + 1,
        snippet: trimSnippet(line)
      });
    }
  }
  return matches;
}

// Parse CSS rule blocks cleanly so vendor-prefixed pairs (e.g. -webkit-backdrop-filter + backdrop-filter)
// inside the same rule block count as a single blurred surface rather than two.
function findBlurredCssBlockLines(cssContent: string): number[] {
  const blurredLines: number[] = [];
  const blurDeclRegex = /(?:-webkit-)?backdrop-filter\s*:\s*blur\(/i;
  let i = 0;
  let line = 1;
  const len = cssContent.length;

  while (i < len) {
    // Skip /* ... */ comments while tracking newlines
    if (cssContent[i] === '/' && cssContent[i + 1] === '*') {
      const end = cssContent.indexOf('*/', i + 2);
      const stop = end === -1 ? len : end + 2;
      for (let k = i; k < stop; k++) {
        if (cssContent[k] === '\n') line++;
      }
      i = stop;
      continue;
    }

    if (cssContent[i] === '{') {
      const blockStart = i + 1;
      const blockLine = line;
      let depth = 1;
      i++;
      while (i < len && depth > 0) {
        if (cssContent[i] === '/' && cssContent[i + 1] === '*') {
          const end = cssContent.indexOf('*/', i + 2);
          const stop = end === -1 ? len : end + 2;
          for (let k = i; k < stop; k++) {
            if (cssContent[k] === '\n') line++;
          }
          i = stop;
          continue;
        }
        if (cssContent[i] === '\n') line++;
        else if (cssContent[i] === '{') depth++;
        else if (cssContent[i] === '}') depth--;
        i++;
      }
      const body = cssContent.slice(blockStart, i - 1);
      // Only treat leaf declaration blocks (no nested rule blocks) as a surface
      if (!body.includes('{') && blurDeclRegex.test(body)) {
        const bodyLines = body.split(/\r?\n/);
        let matchLine = blockLine;
        for (let bIdx = 0; bIdx < bodyLines.length; bIdx++) {
          if (blurDeclRegex.test(bodyLines[bIdx] ?? '')) {
            matchLine = blockLine + bIdx;
            break;
          }
        }
        blurredLines.push(matchLine);
      }
      continue;
    }

    if (cssContent[i] === '\n') line++;
    i++;
  }

  return blurredLines;
}

// 5. Glassmorphism everywhere
function detectGlassmorphismEverywhere(
  content: string,
  lines: string[],
  ext: string
): RawMatch[] {
  const blurredSurfaceLines: number[] = [];

  if (STYLE_EXTENSIONS.has(ext)) {
    blurredSurfaceLines.push(...findBlurredCssBlockLines(content));
  } else {
    const twBlurRegex = /\bbackdrop-blur(?:-[a-z0-9]+)?\b/i;
    const inlineBlurRegex = /style\s*=\s*["'][^"']*(?:-webkit-)?backdrop-filter\s*:\s*blur\(/i;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      if (isCommentLine(line)) continue;
      if (twBlurRegex.test(line) || inlineBlurRegex.test(line)) {
        blurredSurfaceLines.push(i + 1);
      }
    }
    // Also inspect any embedded <style> block by rule block
    const styleMatch = content.match(/<style\b[^>]*>([\s\S]*?)<\/style>/i);
    if (styleMatch && styleMatch[1] && styleMatch.index !== undefined) {
      const styleStartLine = content.slice(0, styleMatch.index).split(/\r?\n/).length;
      for (const relLine of findBlurredCssBlockLines(styleMatch[1])) {
        blurredSurfaceLines.push(styleStartLine + relLine - 1);
      }
    }
  }

  const glassClassUsage = /\bclass(?:Name)?=["'][^"']*\bglass(?:-card|-panel)?\b[^"']*["']/i;
  let glassClassCount = 0;
  let firstGlassClassLine = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;
    if (glassClassUsage.test(line)) {
      glassClassCount++;
      if (firstGlassClassLine === -1) firstGlassClassLine = i + 1;
    }
  }

  const matches: RawMatch[] = [];
  if (blurredSurfaceLines.length >= 2) {
    const firstLine = blurredSurfaceLines[0]!;
    matches.push({
      ruleId: 'glassmorphism-everywhere',
      line: firstLine,
      snippet: `${trimSnippet(lines[firstLine - 1] ?? '')} (${blurredSurfaceLines.length} blurred surfaces in file)`
    });
  } else if (glassClassCount >= 3 && firstGlassClassLine > 0) {
    matches.push({
      ruleId: 'glassmorphism-everywhere',
      line: firstGlassClassLine,
      snippet: `${trimSnippet(lines[firstGlassClassLine - 1] ?? '')} (${glassClassCount} glass surfaces in file)`
    });
  }
  return matches;
}

// 6. Same large radius on everything
function detectUniformLargeRadius(lines: string[]): RawMatch[] {
  const largeRadiusLines: number[] = [];
  let hasVariedSmallRadius = false;

  const largeTwRadius = /\brounded-(?:2xl|3xl)\b/;
  const largeCssRadius = /border-radius\s*:\s*(?:(?:2[0-9]|3[0-9]|4[0-9])px|(?:1\.[5-9]|[2-9](?:\.\d+)?)rem)/i;
  const smallRadius = /\brounded-(?:none|sm|md)\b|--radius-sm|border-radius\s*:\s*(?:[0-8]px|0\.[1-5]rem)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    if (smallRadius.test(line)) {
      hasVariedSmallRadius = true;
    }
    if (largeTwRadius.test(line) || largeCssRadius.test(line)) {
      largeRadiusLines.push(i + 1);
    }
  }

  if (largeRadiusLines.length >= 4 && !hasVariedSmallRadius) {
    const firstLine = largeRadiusLines[0]!;
    return [
      {
        ruleId: 'uniform-large-radius',
        line: firstLine,
        snippet: `${trimSnippet(lines[firstLine - 1] ?? '')} (${largeRadiusLines.length} elements share large radius with no scale hierarchy)`
      }
    ];
  }
  return [];
}

// 7. Centered-everything layout
function detectCenteredEverything(lines: string[]): RawMatch[] {
  const centerLines: number[] = [];
  let leftAlignedCount = 0;

  const centerRegex = /\btext-center\b|text-align\s*:\s*center\b/i;
  const leftRegex = /\btext-left\b|text-align\s*:\s*left\b/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    if (centerRegex.test(line)) {
      centerLines.push(i + 1);
    }
    if (leftRegex.test(line)) {
      leftAlignedCount++;
    }
  }

  if (centerLines.length >= 4 && leftAlignedCount === 0) {
    const firstLine = centerLines[0]!;
    return [
      {
        ruleId: 'centered-everything-layout',
        line: firstLine,
        snippet: `${trimSnippet(lines[firstLine - 1] ?? '')} (${centerLines.length} centered blocks with no left reading rail)`
      }
    ];
  }
  return [];
}

// 8. Vague AI buzzword hero copy
function detectVagueHeroCopy(lines: string[], ext: string): RawMatch[] {
  if (!MARKUP_EXTENSIONS.has(ext)) return [];
  const matches: RawMatch[] = [];

  const buzzwordRegex =
    /\b(?:unlock the power of|revolutionize your|supercharge your|next-generation (?:platform|solution|experience|workflow)|elevate your (?:brand|workflow|experience|business|digital|dining|presence)|seamless(?:ly)? (?:experience|workflow|solution|integration)|unleash (?:the full potential|your potential|the power)|transform the way you|reimagine (?:the future|your workflow|what's possible)|ai-powered future|cutting-edge solution)\b/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    if (buzzwordRegex.test(line)) {
      matches.push({
        ruleId: 'vague-hero-copy',
        line: i + 1,
        snippet: trimSnippet(line)
      });
    }
  }
  return matches;
}

// 9. Invented testimonials or fabricated stats
function detectInventedTestimonialsOrStats(lines: string[], ext: string): RawMatch[] {
  if (!MARKUP_EXTENSIONS.has(ext)) return [];
  const matches: RawMatch[] = [];

  const patterns = [
    /\btrusted by (?:10,000|50,000|100,000|10k|50k|100k)\+\s*(?:teams|companies|developers|users|businesses|brands)\b/i,
    /\b99\.99?%\s*(?:customer\s+)?satisfaction\b/i,
    /\b(?:10x|100x)\s+faster\b/i,
    /\b(?:Sarah Chen|Alex Rivera|Marcus Vance|Elena Rostova|John Doe|Jane Doe|Emily Carter|David Kim)\b[^\n]{0,40}\b(?:CEO|CTO|VP|Founder|Head of|Director)\b/i,
    /\b(?:TechCorp|Acme Corp|InnovateCo|FutureStack|Synergy Labs|Cloudify Inc)\b/i,
    /completely transformed our workflow/i,
    /\bgame[- ]changer for our (?:entire )?team\b/i
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (isCommentLine(line)) continue;

    for (const pattern of patterns) {
      if (pattern.test(line)) {
        matches.push({
          ruleId: 'invented-testimonials-or-stats',
          line: i + 1,
          snippet: trimSnippet(line)
        });
        break;
      }
    }
  }
  return matches;
}

// 10. Missing reduced-motion guard
function detectMissingReducedMotion(content: string, lines: string[], ext: string): RawMatch[] {
  const matches: RawMatch[] = [];
  const hasMediaReducedMotion = /prefers-reduced-motion/i.test(content);

  if (STYLE_EXTENSIONS.has(ext) || /<style\b/i.test(content)) {
    if (!hasMediaReducedMotion) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] ?? '';
        if (isCommentLine(line)) continue;
        if (/@keyframes\b|\banimation\s*:/i.test(line)) {
          matches.push({
            ruleId: 'missing-reduced-motion-guard',
            line: i + 1,
            snippet: trimSnippet(line)
          });
          break; // Report once per stylesheet/style block
        }
      }
    }
  }

  if (MARKUP_EXTENSIONS.has(ext)) {
    const twAnimRegex = /\banimate-(?:bounce|pulse|ping|spin)\b/;
    const twMotionGuard = /\b(?:motion-reduce:|motion-safe:)/;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      if (isCommentLine(line)) continue;
      if (twAnimRegex.test(line) && !twMotionGuard.test(line) && !hasMediaReducedMotion) {
        matches.push({
          ruleId: 'missing-reduced-motion-guard',
          line: i + 1,
          snippet: trimSnippet(line)
        });
      }
    }
  }

  return matches;
}

function collectFiles(targetPath: string): string[] {
  const stat = statSync(targetPath);
  if (stat.isFile()) {
    return SUPPORTED_EXTENSIONS.has(extname(targetPath).toLowerCase())
      ? [targetPath]
      : [];
  }

  const results: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (SKIP_DIRS.has(entry)) continue;
      const full = join(dir, entry);
      const entryStat = statSync(full);
      if (entryStat.isDirectory()) {
        walk(full);
      } else if (SUPPORTED_EXTENSIONS.has(extname(full).toLowerCase())) {
        results.push(full);
      }
    }
  };
  walk(targetPath);
  return results.sort();
}

export function scanFile(
  filePath: string,
  rootDir: string,
  configAllowedRules: Set<string> = new Set()
): { findings: AuditFinding[]; suppressedCount: number; warnings: string[] } {
  const content = readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const ext = extname(filePath).toLowerCase();
  const ruleMap = getAuditRuleMap();
  const knownRuleIds = new Set(ruleMap.keys());
  const directives = parseIgnoreDirectives(content, configAllowedRules, knownRuleIds);
  const relFile = relative(rootDir, filePath).replace(/\\/g, '/') || filePath;
  const warnings = directives.warnings.map((w) => `${relFile}:${w.line}: ${w.message}`);

  const rawMatches: RawMatch[] = [
    ...detectPurpleBlueGradient(lines),
    ...detectGradientHeadlineText(lines, ext),
    ...detectIdenticalThreeCardRow(content, lines, ext),
    ...detectEmojiAsUiIcon(lines, ext),
    ...detectGlassmorphismEverywhere(content, lines, ext),
    ...detectUniformLargeRadius(lines),
    ...detectCenteredEverything(lines),
    ...detectVagueHeroCopy(lines, ext),
    ...detectInventedTestimonialsOrStats(lines, ext),
    ...detectMissingReducedMotion(content, lines, ext)
  ];

  const findings: AuditFinding[] = [];
  let suppressedCount = 0;

  for (const match of rawMatches) {
    if (isIgnored(directives, match.ruleId, match.line)) {
      suppressedCount++;
      continue;
    }
    const rule = ruleMap.get(match.ruleId);
    if (!rule) continue;
    findings.push({
      ruleId: rule.id,
      ruleName: rule.name,
      severity: rule.severity,
      category: rule.category,
      file: relFile,
      line: match.line,
      snippet: match.snippet,
      why: rule.whyItMatters,
      fix: rule.fixGuidance
    });
  }

  findings.sort((a, b) => a.line - b.line || a.ruleId.localeCompare(b.ruleId));
  return { findings, suppressedCount, warnings };
}

export function scanTarget(target: string): AuditReport {
  const absTarget = resolve(target);
  const rootDir = statSync(absTarget).isDirectory()
    ? absTarget
    : resolve(absTarget, '..');
  const configAllowedRules = loadConfigAllowedRules(rootDir);
  const files = collectFiles(absTarget);

  const allFindings: AuditFinding[] = [];
  const allWarnings: string[] = [];
  let suppressedCount = 0;

  for (const file of files) {
    const result = scanFile(file, rootDir, configAllowedRules);
    allFindings.push(...result.findings);
    allWarnings.push(...result.warnings);
    suppressedCount += result.suppressedCount;
  }

  const summary = {
    high: allFindings.filter((f) => f.severity === 'high').length,
    medium: allFindings.filter((f) => f.severity === 'medium').length,
    low: allFindings.filter((f) => f.severity === 'low').length,
    total: allFindings.length
  };

  return {
    target: absTarget,
    filesScanned: files.length,
    suppressedCount,
    findings: allFindings,
    warnings: allWarnings,
    summary
  };
}
