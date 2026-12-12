import { describe, expect, it } from 'vitest';
import {
  exportCssVariables,
  exportFontLicenses,
  selectSystemBundle
} from '../src/system/index.js';

describe('Non-Latin subset @font-face and unicode-range generation (Item 2)', () => {
  const SCRIPT_CASES: Array<{
    lang: string;
    expectedSubset: string;
    expectedUnicodeRangeFragment: string;
  }> = [
    { lang: 'ar', expectedSubset: 'arabic', expectedUnicodeRangeFragment: 'U+0600-06FF' },
    { lang: 'he', expectedSubset: 'hebrew', expectedUnicodeRangeFragment: 'U+0590-05FF' },
    { lang: 'hi', expectedSubset: 'devanagari', expectedUnicodeRangeFragment: 'U+0900-097F' },
    { lang: 'th', expectedSubset: 'thai', expectedUnicodeRangeFragment: 'U+0E01-0E5B' },
    { lang: 'ru', expectedSubset: 'cyrillic', expectedUnicodeRangeFragment: 'U+0400-045F' },
    { lang: 'el', expectedSubset: 'greek', expectedUnicodeRangeFragment: 'U+0370-0377' },
    { lang: 'vi', expectedSubset: 'vietnamese', expectedUnicodeRangeFragment: 'U+0102-0103' },
    { lang: 'de', expectedSubset: 'latin-ext', expectedUnicodeRangeFragment: 'U+0100-02BA' },
    { lang: 'ja', expectedSubset: 'japanese', expectedUnicodeRangeFragment: 'U+3040-309F' }
  ];

  for (const { lang, expectedSubset, expectedUnicodeRangeFragment } of SCRIPT_CASES) {
    it(`emits @font-face with ${expectedSubset} subset and unicode-range for --languages ${lang}`, () => {
      const bundle = selectSystemBundle({
        industry: 'editorial',
        tones: ['editorial'],
        languages: [lang]
      });
      const css = exportCssVariables(bundle, { fontLoading: 'self-hosted' });
      expect(css).toContain('unicode-range:');
      expect(css).toContain(expectedUnicodeRangeFragment);
      expect(css).toContain(`-${expectedSubset}-`);

      const lic = exportFontLicenses(bundle);
      expect(lic).toContain(`-${expectedSubset}-`);
    });
  }
});
