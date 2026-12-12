import { describe, expect, it } from 'vitest';
import { proposeDirections } from '../src/direction/index.js';
import {
  fontCoversScripts,
  loadFonts,
  resolveScriptsForLanguages
} from '../src/system/index.js';

describe('Multi-script font coverage and language validation (Item 5)', () => {
  const REQUIRED_SCRIPTS = [
    { lang: 'ar', script: 'arabic' as const },
    { lang: 'he', script: 'hebrew' as const },
    { lang: 'hi', script: 'devanagari' as const },
    { lang: 'th', script: 'thai' as const },
    { lang: 'ja', script: 'japanese' as const },
    { lang: 'zh', script: 'chinese-simplified' as const },
    { lang: 'zh-Hant', script: 'chinese-traditional' as const },
    { lang: 'ko', script: 'korean' as const }
  ];

  for (const { lang, script } of REQUIRED_SCRIPTS) {
    it(`has at least 3 font pairings covering ${lang} (${script}) and never proposes incompatible fonts`, () => {
      const fonts = loadFonts();
      const matching = fonts.filter((f) => fontCoversScripts(f, [script]));
      expect(matching.length).toBeGreaterThanOrEqual(3);

      const proposals = proposeDirections({
        product: 'Regional Portal',
        audience: 'local readers',
        industry: 'editorial',
        tones: ['editorial'],
        languages: [lang]
      });

      expect(proposals).toHaveLength(3);
      const fontMap = new Map(fonts.map((f) => [f.id, f]));
      for (const p of proposals) {
        const pairing = fontMap.get(p.font.id);
        expect(pairing).toBeDefined();
        expect(
          fontCoversScripts(pairing!, [script]),
          `Proposed font "${p.font.id}" does not cover required script "${script}" for "${lang}"`
        ).toBe(true);
      }
    });
  }

  it('rejects unknown language codes like "am" instead of silently treating them as Latin', () => {
    expect(() => resolveScriptsForLanguages(['am'])).toThrow(/unknown language/i);
  });

  it('never falls back to incompatible fonts when no font covers a requested script combination', () => {
    expect(() =>
      proposeDirections({
        product: 'Global App',
        audience: 'multilingual users',
        industry: 'saas',
        tones: ['precise'],
        languages: ['ar', 'ja', 'th']
      })
    ).toThrow(/no font pairing/i);
  });
});
