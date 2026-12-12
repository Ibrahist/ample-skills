import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface MarkdownHeading {
  level: number;
  raw: string;
  normalized: string;
  lineIndex: number;
}

/**
 * Strip decorative emoji/symbol prefixes and optional leading numeric labels
 * (e.g. "### 3. Update" -> "Update", "## 🛠️ Managing Fixes" -> "Managing Fixes")
 * so heading checks stay resilient to formatting while enforcing required sections.
 */
function normalizeHeading(raw: string): string {
  return raw
    .replace(/(?:\p{Extended_Pictographic}|\uFE0E|\uFE0F|\u200D|\u20E3)/gu, '')
    .replace(/^\s*(?:\d+[.)]\s*)+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseHeadings(markdown: string): MarkdownHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: MarkdownHeading[] = [];
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (match) {
      const level = match[1]!.length;
      const raw = match[2]!.trim();
      headings.push({
        level,
        raw,
        normalized: normalizeHeading(raw),
        lineIndex: i
      });
    }
  }

  return headings;
}

/**
 * Replicates GitHub's Markdown heading anchor slug generation (`github-slugger` /
 * GitHub `html-pipeline`): strips inline markdown emphasis/code, lowercases,
 * removes Unicode punctuation/symbols except `-` and `_` (preserving `Mn` marks
 * such as U+FE0F just as GitHub does), and maps spaces to `-`.
 */
function githubHeadingSlug(raw: string): string {
  return raw
    .replace(/[`*_~]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/ /g, '-');
}

function getSectionContent(markdown: string, level: number, titlePattern: RegExp): string {
  const lines = markdown.split(/\r?\n/);
  const headings = parseHeadings(markdown);
  const startIdx = headings.findIndex(
    (h) => h.level === level && titlePattern.test(h.normalized)
  );
  if (startIdx === -1) return '';

  const startLine = headings[startIdx]!.lineIndex + 1;
  let endLine = lines.length;
  for (let i = startIdx + 1; i < headings.length; i += 1) {
    if (headings[i]!.level <= level) {
      endLine = headings[i]!.lineIndex;
      break;
    }
  }
  return lines.slice(startLine, endLine).join('\n');
}

describe('README completeness and honesty (Item 13)', () => {
  const readme = () => readFileSync(resolve(process.cwd(), 'README.md'), 'utf8');

  it('includes Table of Contents, Update, Removal, Troubleshooting, FAQ, and Known Limitations sections', () => {
    const text = readme();
    const headings = parseHeadings(text);
    const hasHeading = (level: number, pattern: RegExp) =>
      headings.some((h) => h.level === level && pattern.test(h.normalized));

    expect(hasHeading(2, /^Table of Contents$/i)).toBe(true);
    expect(hasHeading(3, /^Updat(?:e|ing)$/i)).toBe(true);
    expect(hasHeading(3, /^(?:Remov(?:e|ing)|Uninstall(?:ing)?)$/i)).toBe(true);
    expect(hasHeading(2, /^Quick Start:\s*New Project$/i)).toBe(true);
    expect(hasHeading(2, /^Quick Start:\s*Existing Project$/i)).toBe(true);
    expect(
      hasHeading(2, /^(?:Managing Fixes|Applying, Rejecting, Ignoring, and Undoing Fixes)$/i)
    ).toBe(true);
    expect(hasHeading(2, /^Command Reference$/i)).toBe(true);
    expect(hasHeading(2, /^Troubleshooting$/i)).toBe(true);
    expect(hasHeading(2, /^FAQ$/i)).toBe(true);
    expect(hasHeading(2, /^Known Limitations$/i)).toBe(true);

    // Ensure the fixes management section still covers applying, rejecting, ignoring, and undoing fixes
    const fixesSection = getSectionContent(
      text,
      2,
      /^(?:Managing Fixes|Applying, Rejecting, Ignoring, and Undoing Fixes)$/i
    );
    expect(fixesSection).toMatch(/applying fixes/i);
    expect(fixesSection).toMatch(/rejecting fixes/i);
    expect(fixesSection).toMatch(/ignoring/i);
    expect(fixesSection).toMatch(/undoing fixes/i);
  });

  it('documents every key CLI option including --brand-primary, --font-loading, --force, --fail-on, and --help', () => {
    const text = readme();
    for (const flag of [
      '--product',
      '--audience',
      '--industry',
      '--tone',
      '--languages',
      '--exclude-palettes',
      '--exclude-fonts',
      '--brand-primary',
      '--brand-heading-font',
      '--brand-body-font',
      '--format',
      '--font-loading',
      '--out',
      '--force',
      '--fail-on',
      '--before',
      '--after',
      '--json',
      '--help'
    ]) {
      expect(text, `README.md missing CLI option ${flag}`).toContain(flag);
    }
  });

  it('only claims actually tested agent environments and does not list untested agents as verified', () => {
    const text = readme();
    const headings = parseHeadings(text);
    expect(headings.some((h) => h.level === 2 && /^Tested Agents$/i.test(h.normalized))).toBe(true);
    expect(text).not.toMatch(/-\s+\*\*Claude Code\*\*:/);
    expect(text).not.toMatch(/-\s+\*\*Codex\s*\/\s*Cursor/);
    // Must not list non-agents (Node CLI or skills-ref) as "Tested Agents"
    const testedSection = getSectionContent(text, 2, /^Tested Agents$/i);
    expect(testedSection.trim().length).toBeGreaterThan(0);
    expect(testedSection).not.toMatch(/-\s+\*\*Standalone Node\.js/);
    expect(testedSection).not.toMatch(/-\s+\*\*Agent Skills `skills-ref/);
  });

  it('keeps README sample output, non-Latin troubleshooting, and CJK script docs accurate (Item 8)', () => {
    const text = readme();
    // Sample output for English+German fintech must not propose a Hebrew font
    expect(text).not.toContain('secular-plex-hebrew');
    // Must not claim CJK means Japanese only
    expect(text).not.toContain('CJK (Japanese)');
    expect(text).toContain('Simplified Chinese');
    expect(text).toContain('Traditional Chinese');
    expect(text).toContain('Korean');
    // Troubleshooting must cover non-Latin font subsets & CJK Fontsource packages
    const troubleSection = getSectionContent(text, 2, /^Troubleshooting$/i);
    expect(troubleSection.trim().length).toBeGreaterThan(0);
    expect(troubleSection).toMatch(/non-Latin|unicode-range|CJK/i);
  });

  it('has valid GitHub anchor links for every Table of Contents entry', () => {
    const text = readme();
    const headings = parseHeadings(text);
    const seen = new Map<string, number>();
    const validSlugs = new Set<string>();

    for (const h of headings) {
      const base = githubHeadingSlug(h.raw);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      validSlugs.add(count === 0 ? base : `${base}-${count}`);
    }

    const tocSection = getSectionContent(text, 2, /^Table of Contents$/i);
    expect(tocSection.trim().length).toBeGreaterThan(0);

    const tocLinks = [...tocSection.matchAll(/\[[^\]]+\]\(#([^)]+)\)/g)].map((m) => m[1]!);
    expect(tocLinks.length).toBeGreaterThan(0);

    for (const anchor of tocLinks) {
      expect(
        validSlugs.has(anchor),
        `Broken Table of Contents anchor "#${anchor}" does not match any README heading slug`
      ).toBe(true);
    }
  });
});
