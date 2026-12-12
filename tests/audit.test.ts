import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadAuditRules, scanTarget } from '../src/audit/index.js';
import { validateSkillDir } from '../src/cli/validate-skills.js';

const fixturesRoot = resolve(process.cwd(), 'tests', 'fixtures', 'audit');

const RULE_FIXTURES: Array<{ ruleId: string; filename: string }> = [
  { ruleId: 'unprompted-purple-blue-gradient', filename: '01-purple-blue-gradient.html' },
  { ruleId: 'gradient-headline-text', filename: '02-gradient-headline-text.html' },
  { ruleId: 'identical-three-card-row', filename: '03-identical-three-card-row.html' },
  { ruleId: 'emoji-as-ui-icon', filename: '04-emoji-as-ui-icon.html' },
  { ruleId: 'glassmorphism-everywhere', filename: '05-glassmorphism-everywhere.css' },
  { ruleId: 'uniform-large-radius', filename: '06-uniform-large-radius.css' },
  { ruleId: 'centered-everything-layout', filename: '07-centered-everything.html' },
  { ruleId: 'vague-hero-copy', filename: '08-vague-hero-copy.html' },
  { ruleId: 'invented-testimonials-or-stats', filename: '09-invented-testimonials-or-stats.html' },
  { ruleId: 'missing-reduced-motion-guard', filename: '10-missing-reduced-motion.css' }
];

describe('ample-audit catalog and skill compliance', () => {
  it('loads and validates at least 10 rules from data/audit-rules.json', () => {
    const rules = loadAuditRules();
    expect(rules.length).toBeGreaterThanOrEqual(10);
    for (const fixture of RULE_FIXTURES) {
      expect(rules.some((r) => r.id === fixture.ruleId)).toBe(true);
    }
  });

  it('validates skills/ample-audit against the Agent Skills specification', () => {
    const issues = validateSkillDir(resolve(process.cwd(), 'skills', 'ample-audit'));
    expect(issues).toEqual([]);
  });
});

describe('ample-audit rule detectors (positive & negative fixtures)', () => {
  for (const { ruleId, filename } of RULE_FIXTURES) {
    it(`triggers "${ruleId}" on bad/${filename}`, () => {
      const report = scanTarget(resolve(fixturesRoot, 'bad', filename));
      const matching = report.findings.filter((f) => f.ruleId === ruleId);
      expect(matching.length).toBeGreaterThan(0);
      expect(matching[0]?.line).toBeGreaterThan(0);
      expect(matching[0]?.why.length).toBeGreaterThan(10);
      expect(matching[0]?.fix.length).toBeGreaterThan(10);
    });

    it(`does NOT trigger "${ruleId}" on good/${filename}`, () => {
      const report = scanTarget(resolve(fixturesRoot, 'good', filename));
      const matching = report.findings.filter((f) => f.ruleId === ruleId);
      expect(matching).toEqual([]);
    });
  }
});

describe('ample-audit ignore directives', () => {
  it('suppresses only the targeted rule on ample-ignore-next-line', () => {
    const report = scanTarget(resolve(fixturesRoot, 'ignore', 'next-line-ignore.html'));
    expect(report.suppressedCount).toBe(1);
    expect(report.findings.some((f) => f.ruleId === 'unprompted-purple-blue-gradient')).toBe(false);
    expect(report.findings.some((f) => f.ruleId === 'vague-hero-copy')).toBe(true);
  });

  it('suppresses targeted rule across file on ample-ignore-file', () => {
    const report = scanTarget(resolve(fixturesRoot, 'ignore', 'file-ignore.css'));
    expect(report.suppressedCount).toBe(1);
    expect(report.findings).toEqual([]);
  });
});
