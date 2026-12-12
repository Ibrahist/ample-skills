import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanTarget } from '../src/audit/index.js';
import { verifyRefinement } from '../src/refine/index.js';
import { checkPaletteContrast, loadPalettes } from '../src/system/index.js';

const SAMPLES = [
  { name: 'saas', expectedPalette: 'nordic-ledger' },
  { name: 'restaurant', expectedPalette: 'roman-terracotta' },
  { name: 'portfolio', expectedPalette: 'tokyo-vermilion' }
] as const;

describe('End-to-end verification on 3 sample sites (SaaS, restaurant, portfolio)', () => {
  const palettes = new Map(loadPalettes().map((p) => [p.id, p]));
  const usedPalettes = new Set<string>();
  const usedFonts = new Set<string>();
  const usedButtons = new Set<string>();
  const usedIcons = new Set<string>();
  const usedScales = new Set<string>();

  for (const sample of SAMPLES) {
    const beforeDir = resolve(process.cwd(), 'examples', sample.name, 'before');
    const afterDir = resolve(process.cwd(), 'examples', sample.name, 'after');

    it(`${sample.name}: audit catches planted AI-look problems in before/`, () => {
      const report = scanTarget(beforeDir);
      const distinctRules = new Set(report.findings.map((f) => f.ruleId));
      expect(report.summary.total).toBeGreaterThanOrEqual(8);
      expect(distinctRules.size).toBeGreaterThanOrEqual(8);
    });

    it(`${sample.name}: refined after/ passes audit with 0 findings and preserves behavior`, () => {
      const afterReport = scanTarget(afterDir);
      expect(afterReport.findings).toEqual([]);

      const refineReport = verifyRefinement(beforeDir, afterDir);
      expect(refineReport.auditImproved).toBe(true);
      expect(refineReport.behaviorPreserved).toBe(true);
      expect(refineReport.pass).toBe(true);
    });

    it(`${sample.name}: tokens.json passes WCAG 2.2 AA and uses its distinct design system`, () => {
      const tokensJson = JSON.parse(
        readFileSync(resolve(afterDir, 'tokens.json'), 'utf8')
      ) as {
        meta: {
          paletteId: string;
          fontPairingId: string;
          buttonPresetId: string;
          iconSetId: string;
          scalePresetId: string;
          wcag22AAPass: boolean;
        };
      };

      expect(tokensJson.meta.wcag22AAPass).toBe(true);
      expect(tokensJson.meta.paletteId).toBe(sample.expectedPalette);

      const palette = palettes.get(tokensJson.meta.paletteId);
      expect(palette).toBeDefined();
      expect(checkPaletteContrast(palette!).pass).toBe(true);

      usedPalettes.add(tokensJson.meta.paletteId);
      usedFonts.add(tokensJson.meta.fontPairingId);
      usedButtons.add(tokensJson.meta.buttonPresetId);
      usedIcons.add(tokensJson.meta.iconSetId);
      usedScales.add(tokensJson.meta.scalePresetId);
    });
  }

  it('guarantees all 3 refined sample sites look distinctly different across every token dimension', () => {
    expect(usedPalettes.size).toBe(3);
    expect(usedFonts.size).toBe(3);
    expect(usedButtons.size).toBe(3);
    expect(usedIcons.size).toBe(3);
    expect(usedScales.size).toBe(3);
  });
});
