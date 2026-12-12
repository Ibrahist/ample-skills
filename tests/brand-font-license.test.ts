import { describe, expect, it } from 'vitest';
import {
  exportCssVariables,
  exportDesignTokensJson,
  exportFontLicenses,
  selectSystemBundle
} from '../src/system/index.js';

describe('Brand font override license and script coverage (Item 8)', () => {
  it('marks designer-supplied heading and body fonts as "unknown, supplied by designer" and emits no loading code for them', () => {
    const bundle = selectSystemBundle({
      industry: 'saas',
      tones: ['precise'],
      designerOverrides: {
        headingFont: 'Acme Display Pro',
        bodyFont: 'Acme Body'
      }
    });

    const css = exportCssVariables(bundle);
    expect(css).toContain('Acme Display Pro (unknown, supplied by designer)');
    expect(css).toContain('Acme Body (unknown, supplied by designer)');
    expect(css).not.toContain('Acme Display Pro (OFL-1.1)');
    expect(css).not.toContain('font-family: "Acme Display Pro"');
    expect(css).not.toContain('font-family: "Acme Body"');

    const cdnCss = exportCssVariables(bundle, { fontLoading: 'cdn' });
    expect(cdnCss).not.toContain('Acme+Display+Pro');
    expect(cdnCss).not.toContain('Acme+Body');

    const json = JSON.parse(exportDesignTokensJson(bundle)) as {
      typography: {
        heading: { license: string; scripts: string[]; licenseUrl?: string | null; sourceUrl?: string | null };
        body: { license: string; scripts: string[]; licenseUrl?: string | null; sourceUrl?: string | null };
      };
    };

    expect(json.typography.heading.license).toBe('unknown, supplied by designer');
    expect(json.typography.heading.scripts).toEqual(['unknown, supplied by designer']);
    expect(json.typography.heading.licenseUrl).toBeNull();
    expect(json.typography.heading.sourceUrl).toBeNull();

    expect(json.typography.body.license).toBe('unknown, supplied by designer');
    expect(json.typography.body.scripts).toEqual(['unknown, supplied by designer']);
    expect(json.typography.body.licenseUrl).toBeNull();
    expect(json.typography.body.sourceUrl).toBeNull();

    const licensesTxt = exportFontLicenses(bundle);
    expect(licensesTxt).not.toContain('Font Family: Acme Display Pro');
    expect(licensesTxt).not.toContain('Font Family: Acme Body');
  });
});
