import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

const AmpleIgnoreConfigSchema = z.object({
  allowRules: z
    .array(
      z.object({
        ruleId: z.string().min(1),
        reason: z.string().min(3)
      })
    )
    .default([])
});

export interface IgnoreDirectives {
  fileAll: boolean;
  fileRules: Set<string>;
  lineAll: Set<number>;
  lineRules: Map<number, Set<string>>;
  configRules: Set<string>;
  warnings: Array<{ line: number; token: string; message: string }>;
}

const DIRECTIVE_REGEX = /ample-ignore(-file|-next-line)?([^\r\n]*)/i;

function parseRawTokens(raw?: string): { empty: boolean; tokens: string[] } {
  if (!raw) return { empty: true, tokens: [] };
  const cleaned = raw.replace(/(?:-->|\*\/\}|\*\/).*$/, '').trim();
  if (!cleaned) return { empty: true, tokens: [] };
  const tokens = cleaned
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return { empty: tokens.length === 0, tokens };
}

export function loadConfigAllowedRules(rootDir: string): Set<string> {
  const configPath = join(rootDir, '.ampleignore.json');
  if (!existsSync(configPath)) return new Set();
  const raw = readFileSync(configPath, 'utf8');
  const parsed = AmpleIgnoreConfigSchema.parse(JSON.parse(raw));
  return new Set(parsed.allowRules.map((entry) => entry.ruleId.toLowerCase()));
}

export function parseIgnoreDirectives(
  content: string,
  configRules: Set<string> = new Set(),
  knownRuleIds?: Set<string>
): IgnoreDirectives {
  const directives: IgnoreDirectives = {
    fileAll: false,
    fileRules: new Set<string>(),
    lineAll: new Set<number>(),
    lineRules: new Map<number, Set<string>>(),
    configRules,
    warnings: []
  };

  const lines = content.split(/\r?\n/);

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNum = idx + 1;
    const line = lines[idx] ?? '';
    const match = line.match(DIRECTIVE_REGEX);
    if (!match) continue;

    const mode = match[1]?.toLowerCase() ?? '';
    const { empty, tokens } = parseRawTokens(match[2]);

    // Only a directive with NO rule text at all means "ignore all rules".
    if (empty) {
      if (mode === '-file') {
        directives.fileAll = true;
      } else {
        const targetLine = mode === '-next-line' ? lineNum + 1 : lineNum;
        directives.lineAll.add(targetLine);
      }
      continue;
    }

    const validRules: string[] = [];
    for (const token of tokens) {
      const normalized = token.toLowerCase();
      const isKebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized);
      const isKnown = isKebab && (!knownRuleIds || knownRuleIds.has(normalized));
      if (isKnown) {
        validRules.push(normalized);
      } else {
        directives.warnings.push({
          line: lineNum,
          token,
          message: `Unknown ignore rule ID "${token}" at line ${lineNum} — nothing suppressed for it.`
        });
      }
    }

    if (validRules.length === 0) {
      continue;
    }

    if (mode === '-file') {
      for (const r of validRules) directives.fileRules.add(r);
    } else {
      const targetLine = mode === '-next-line' ? lineNum + 1 : lineNum;
      const set = directives.lineRules.get(targetLine) ?? new Set<string>();
      for (const r of validRules) set.add(r);
      directives.lineRules.set(targetLine, set);
    }
  }

  return directives;
}

export function isIgnored(
  directives: IgnoreDirectives,
  ruleId: string,
  line: number
): boolean {
  const normalized = ruleId.toLowerCase();
  if (directives.fileAll) return true;
  if (directives.fileRules.has(normalized)) return true;
  if (directives.configRules.has(normalized)) return true;
  if (directives.lineAll.has(line)) return true;
  const lineSpecific = directives.lineRules.get(line);
  if (lineSpecific && lineSpecific.has(normalized)) return true;
  return false;
}
