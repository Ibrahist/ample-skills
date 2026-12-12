import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  checkPaletteContrast,
  contrastRatio,
  parseOklch,
  selectSystemBundle
} from '../src/system/index.js';

describe('Brand primary derivation, hex input, and contrast guidance (Item 4)', () => {
  it('derives hover, active, onPrimary, and focusRing from a light brand color without mutating primary', () => {
    const brand = 'oklch(0.85 0.15 95)';
    const bundle = selectSystemBundle({
      industry: 'saas',
      tones: ['precise'],
      designerOverrides: { primaryOklch: brand }
    });

    // Designer's exact primary is preserved
    expect(bundle.palette.light.primary).toBe(brand);
    expect(bundle.palette.dark.primary).toBe(brand);

    // onPrimary switches to high-contrast dark ink (>= 4.5:1)
    expect(contrastRatio(bundle.palette.light.onPrimary, bundle.palette.light.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(bundle.palette.light.onPrimary, bundle.palette.light.primaryHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(bundle.palette.light.onPrimary, bundle.palette.light.primaryActive)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(bundle.palette.dark.onPrimary, bundle.palette.dark.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(bundle.palette.dark.onPrimary, bundle.palette.dark.primaryHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(bundle.palette.dark.onPrimary, bundle.palette.dark.primaryActive)).toBeGreaterThanOrEqual(4.5);

    // Hover, active, and focusRing share the brand hue (95°), NOT the old palette hue
    expect(Math.abs(parseOklch(bundle.palette.light.primaryHover).h - 95)).toBeLessThan(2);
    expect(Math.abs(parseOklch(bundle.palette.light.primaryActive).h - 95)).toBeLessThan(2);
    expect(Math.abs(parseOklch(bundle.palette.light.focusRing).h - 95)).toBeLessThan(2);
    expect(Math.abs(parseOklch(bundle.palette.dark.primaryHover).h - 95)).toBeLessThan(2);
    expect(Math.abs(parseOklch(bundle.palette.dark.primaryActive).h - 95)).toBeLessThan(2);
    expect(Math.abs(parseOklch(bundle.palette.dark.focusRing).h - 95)).toBeLessThan(2);

    // Focus ring passes >= 3.0:1 on light & dark surfaces
    expect(contrastRatio(bundle.palette.light.focusRing, bundle.palette.light.bg)).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio(bundle.palette.dark.focusRing, bundle.palette.dark.bg)).toBeGreaterThanOrEqual(3.0);
  });

  it('accepts hex input like #ff6600 without crashing', () => {
    const bundle = selectSystemBundle({
      industry: 'saas',
      tones: ['precise'],
      designerOverrides: { primaryOklch: '#ff6600' }
    });

    const parsed = parseOklch(bundle.palette.light.primary);
    expect(parsed.l).toBeGreaterThan(0.5);
    expect(parsed.c).toBeGreaterThan(0.15);
    expect(contrastRatio(bundle.palette.light.onPrimary, bundle.palette.light.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it('refuses to write failing contrast tokens by default and suggests an accessible companion shade', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'ample-brand-fail-'));
    try {
      const res = spawnSync(
        process.execPath,
        [
          resolve(process.cwd(), 'skills', 'ample-system', 'scripts', 'generate-system.mjs'),
          '--industry',
          'saas',
          '--brand-primary',
          'oklch(0.85 0.15 95)',
          '--out',
          outDir
        ],
        { encoding: 'utf8' }
      );
      expect(res.status).not.toBe(0);
      expect(res.stderr).toMatch(/companion/i);
      expect(res.stderr).toMatch(/oklch\(/i);
      expect(existsSync(join(outDir, 'tokens.css'))).toBe(false);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('falls back to pure black or pure white for mid-grey brand colors like #777777 and #757575 (Item 6)', () => {
    for (const hex of ['#777777', '#757575']) {
      const bundle = selectSystemBundle({
        industry: 'saas',
        tones: ['precise'],
        designerOverrides: { primaryOklch: hex }
      });
      const report = checkPaletteContrast(bundle.palette);
      expect(
        report.failures,
        `Brand grey ${hex} failed WCAG 2.2 AA: ${JSON.stringify(report.failures)}`
      ).toEqual([]);
      expect(report.pass).toBe(true);
    }
  });
});
