import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSkillDir } from '../src/cli/validate-skills.js';
import {
  exportCssVariables,
  exportDesignTokensJson,
  exportTailwindTheme,
  fontCoversScripts,
  resolveScriptsForLanguages,
  selectSystemBundle
} from '../src/system/index.js';

describe('ample-system selector, language coverage, and anti-repetition', () => {
  it('validates skills/ample-system against the Agent Skills specification', () => {
    const issues = validateSkillDir(resolve(process.cwd(), 'skills', 'ample-system'));
    expect(issues).toEqual([]);
  });

  it('selects fonts that cover requested non-Latin scripts (Arabic, Japanese, Russian)', () => {
    const arBundle = selectSystemBundle({ industry: 'saas', languages: ['en', 'ar'] });
    expect(fontCoversScripts(arBundle.font, ['arabic', 'latin'])).toBe(true);

    const jaBundle = selectSystemBundle({ industry: 'restaurant', languages: ['ja', 'en'] });
    expect(fontCoversScripts(jaBundle.font, ['japanese', 'latin'])).toBe(true);

    const ruBundle = selectSystemBundle({ industry: 'editorial', languages: ['ru'] });
    expect(fontCoversScripts(ruBundle.font, ['cyrillic'])).toBe(true);
  });

  it('resolves multi-language script requirements accurately', () => {
    expect(resolveScriptsForLanguages(['en', 'vi', 'el'])).toEqual(
      expect.arrayContaining(['latin', 'vietnamese', 'greek'])
    );
  });

  it('avoids repeating previously used palettes and fonts via exclusion list', () => {
    const first = selectSystemBundle({ industry: 'saas', tones: ['precise'] });
    const second = selectSystemBundle({
      industry: 'saas',
      tones: ['precise'],
      excludePaletteIds: [first.palette.id],
      excludeFontIds: [first.font.id]
    });
    expect(second.palette.id).not.toBe(first.palette.id);
    expect(second.font.id).not.toBe(first.font.id);
  });

  it('preserves designer overrides while filling only the gaps', () => {
    const customPrimary = 'oklch(0.45 0.13 190)';
    const bundle = selectSystemBundle({
      industry: 'restaurant',
      tones: ['warm'],
      designerOverrides: {
        primaryOklch: customPrimary,
        headingFont: 'Custom Display Brand Serif'
      }
    });
    expect(bundle.palette.light.primary).toBe(customPrimary);
    expect(bundle.font.heading.family).toBe('Custom Display Brand Serif');
    expect(bundle.suggestionsNote.some((n) => n.includes('[Designer Asset Preserved]'))).toBe(
      true
    );
  });
});

describe('ample-system exporters (CSS, Tailwind, JSON)', () => {
  const bundle = selectSystemBundle({
    industry: 'saas',
    tones: ['precise', 'minimal'],
    languages: ['en']
  });

  it('exports CSS variables with light/dark OKLCH, 4 button variants, 6 states, and reduced-motion', () => {
    const css = exportCssVariables(bundle);
    expect(css).toContain(':root {');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain('oklch(');
    expect(css).toContain('.btn-primary');
    expect(css).toContain('.btn-secondary');
    expect(css).toContain('.btn-tertiary');
    expect(css).toContain('.btn-destructive');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('[aria-busy="true"]');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain(bundle.font.heading.license);
    expect(css).toContain(bundle.icon.npmPackage);
  });

  it('exports a Tailwind v4 @theme bridge referencing CSS variables', () => {
    const tw = exportTailwindTheme(bundle);
    expect(tw).toContain('@theme {');
    expect(tw).toContain('--color-primary: var(--color-primary);');
    expect(tw).toContain('--font-heading: var(--font-heading);');
  });

  it('exports valid W3C-structured design tokens JSON with WCAG pass metadata', () => {
    const raw = exportDesignTokensJson(bundle);
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const meta = parsed['meta'] as Record<string, unknown>;
    expect(meta['wcag22AAPass']).toBe(true);
    expect(meta['paletteId']).toBe(bundle.palette.id);
    expect(meta['iconSetId']).toBe(bundle.icon.id);
  });
});
