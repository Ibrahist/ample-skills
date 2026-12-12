import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanTarget } from '../src/audit/index.js';

const fixturesRoot = resolve(process.cwd(), 'tests', 'fixtures', 'audit');

describe('Audit false positives and misses (Item 11)', () => {
  it('does NOT flag a single navbar using both backdrop-filter and -webkit-backdrop-filter', () => {
    const report = scanTarget(resolve(fixturesRoot, 'good', '05-prefixed-navbar-blur.css'));
    expect(report.findings.filter((f) => f.ruleId === 'glassmorphism-everywhere')).toEqual([]);
  });

  it('does NOT flag plain text checkmarks like "✓ Free returns" as emoji UI icons', () => {
    const report = scanTarget(resolve(fixturesRoot, 'good', '04-text-checkmarks.html'));
    expect(report.findings.filter((f) => f.ruleId === 'emoji-as-ui-icon')).toEqual([]);
  });

  it('DOES detect identical three-card rows rendered with JSX .map() when source array has 3 static feature items', () => {
    const report = scanTarget(resolve(fixturesRoot, 'bad', '03-three-cards-map.tsx'));
    expect(
      report.findings.some((f) => f.ruleId === 'identical-three-card-row')
    ).toBe(true);
  });

  it('does NOT flag a dynamic products.map(...) grid of unknown length (Item 7)', () => {
    const report = scanTarget(resolve(fixturesRoot, 'good', '03-product-grid-map.tsx'));
    expect(
      report.findings.filter((f) => f.ruleId === 'identical-three-card-row')
    ).toEqual([]);
  });

  it('does NOT flag a 6-item static catalog .map(...) rendered in grid-cols-3 (Item 7)', () => {
    const report = scanTarget(resolve(fixturesRoot, 'good', '03-six-item-grid-map.tsx'));
    expect(
      report.findings.filter((f) => f.ruleId === 'identical-three-card-row')
    ).toEqual([]);
  });
});
