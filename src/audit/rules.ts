import { readFileSync } from 'node:fs';
import {
  AuditRuleCatalogSchema,
  type AuditRule
} from '../schemas/audit-rule.js';
import { getDataPath } from '../utils/paths.js';

let cachedRules: AuditRule[] | null = null;

export function loadAuditRules(): AuditRule[] {
  if (cachedRules) return cachedRules;
  const raw = readFileSync(getDataPath('audit-rules.json'), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  cachedRules = AuditRuleCatalogSchema.parse(parsed);
  return cachedRules;
}

export function getAuditRuleMap(): Map<string, AuditRule> {
  return new Map(loadAuditRules().map((rule) => [rule.id, rule]));
}
