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
}

const DIRECTIVE_REGEX = /ample-ignore(-file|-next-line)?([^\r\n]*)/i;
const VALID_RULE_ID_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseRuleList(raw?: string): string[] {
  if (!raw) return [];
  // Strip trailing HTML/CSS/JSX comment closers before tokenizing rule IDs
  const cleaned = raw.replace(/(?:-->|\*\/\}|\*\/).*$/, '').trim();
  if (!cleaned) return [];
  return cleaned
    .split(/[\s,]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => VALID_RULE_ID_REGEX.test(item));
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
  configRules: Set<string> = new Set()
): IgnoreDirectives {
  const directives: IgnoreDirectives = {
    fileAll: false,
    fileRules: new Set<string>(),
    lineAll: new Set<number>(),
    lineRules: new Map<number, Set<string>>(),
    configRules
  };

  const lines = content.split(/\r?\n/);

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNum = idx + 1;
    const line = lines[idx] ?? '';
    const match = line.match(DIRECTIVE_REGEX);
    if (!match) continue;

    const mode = match[1]?.toLowerCase() ?? '';
    const rules = parseRuleList(match[2]);

    if (mode === '-file') {
      if (rules.length === 0) {
        directives.fileAll = true;
      } else {
        for (const r of rules) directives.fileRules.add(r);
      }
    } else {
      const targetLine = mode === '-next-line' ? lineNum + 1 : lineNum;
      if (rules.length === 0) {
        directives.lineAll.add(targetLine);
      } else {
        const set = directives.lineRules.get(targetLine) ?? new Set<string>();
        for (const r of rules) set.add(r);
        directives.lineRules.set(targetLine, set);
      }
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
