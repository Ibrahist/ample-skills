import { describe, expect, it } from 'vitest';
import {
  checkPaletteContrast,
  contrastRatio,
  oklchToHex
} from '../src/system/contrast.js';
import { loadAllCatalogs } from '../src/system/catalogs.js';

describe('OKLCH contrast math engine', () => {
  it('computes ~21:1 contrast between pure white and pure black', () => {
    const ratio = contrastRatio('oklch(1 0 0)', 'oklch(0 0 0)');
    expect(ratio).toBeCloseTo(21, 1);
  });

  it('computes 1:1 contrast for identical colors', () => {
    const ratio = contrastRatio('oklch(0.55 0.12 210)', 'oklch(0.55 0.12 210)');
    expect(ratio).toBeCloseTo(1, 3);
  });

  it('converts OKLCH to valid 6-digit hex strings', () => {
    expect(oklchToHex('oklch(1 0 0)')).toBe('#ffffff');
    expect(oklchToHex('oklch(0 0 0)')).toBe('#000000');
    expect(oklchToHex('oklch(0.55 0.14 36)')).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('Design system catalogs and WCAG 2.2 AA contrast verification', () => {
  const catalogs = loadAllCatalogs();

  it('provides at least 30 varied palettes and 30 open-licensed font pairings', () => {
    expect(catalogs.palettes.length).toBeGreaterThanOrEqual(30);
    expect(catalogs.fonts.length).toBeGreaterThanOrEqual(30);
    expect(catalogs.buttons.length).toBeGreaterThanOrEqual(4);
    expect(catalogs.icons.length).toBeGreaterThanOrEqual(5);
    expect(catalogs.scales.length).toBeGreaterThanOrEqual(4);
  });

  it('verifies every palette passes WCAG 2.2 AA in both light and dark modes', () => {
    for (const palette of catalogs.palettes) {
      const report = checkPaletteContrast(palette);
      expect(
        report.failures,
        `Palette "${palette.id}" failed contrast checks: ${JSON.stringify(report.failures)}`
      ).toEqual([]);
      expect(report.pass).toBe(true);
    }
  });

  it('verifies every font pairing declares open licenses and non-empty script coverage', () => {
    const allowed = new Set(['OFL-1.1', 'Apache-2.0', 'MIT', 'UFL-1.0']);
    for (const pairing of catalogs.fonts) {
      expect(allowed.has(pairing.heading.license)).toBe(true);
      expect(allowed.has(pairing.body.license)).toBe(true);
      expect(pairing.heading.scripts.length).toBeGreaterThan(0);
      expect(pairing.body.scripts.length).toBeGreaterThan(0);
      if (pairing.mono) {
        expect(allowed.has(pairing.mono.license)).toBe(true);
      }
    }
  });

  it('verifies every button preset defines all 4 variants and all 6 interactive states', () => {
    const variants = ['primary', 'secondary', 'tertiary', 'destructive'] as const;
    const states = ['default', 'hover', 'focusVisible', 'active', 'disabled', 'loading'] as const;
    for (const preset of catalogs.buttons) {
      for (const variant of variants) {
        for (const state of states) {
          expect(preset.variants[variant][state]).toBeDefined();
        }
      }
    }
  });

  it('verifies every scale preset includes a prefers-reduced-motion safeguard', () => {
    for (const scale of catalogs.scales) {
      expect(scale.motion.reducedMotionRule).toContain('prefers-reduced-motion');
    }
  });
});
