import { describe, expect, it } from 'vitest';
import { proposeDirections } from '../src/direction/index.js';
import {
  exportCssVariables,
  loadFonts,
  resolveScriptsForLanguages,
  selectSystemBundle
} from '../src/system/index.js';

describe('Split CJK into Japanese, Simplified Chinese, Traditional Chinese, and Korean (Item 3)', () => {
  const JAPANESE_ONLY_FONTS = new Set([
    'noto-serif-jp-sans',
    'shippori-zen-kaku-jp',
    'biz-udpmincho-mplus-jp'
  ]);

  it('maps ja, zh/zh-hans, zh-hant/zh-tw, and ko to distinct script tags', () => {
    expect(resolveScriptsForLanguages(['ja'])).toEqual(['japanese']);
    expect(resolveScriptsForLanguages(['zh'])).toEqual(['chinese-simplified']);
    expect(resolveScriptsForLanguages(['zh-Hans'])).toEqual(['chinese-simplified']);
    expect(resolveScriptsForLanguages(['zh-Hant'])).toEqual(['chinese-traditional']);
    expect(resolveScriptsForLanguages(['zh-TW'])).toEqual(['chinese-traditional']);
    expect(resolveScriptsForLanguages(['ko'])).toEqual(['korean']);
  });

  it('never assigns Japanese fonts to Simplified Chinese (zh), Traditional Chinese (zh-Hant), or Korean (ko)', () => {
    for (const lang of ['zh', 'zh-Hant', 'ko']) {
      const bundle = selectSystemBundle({
        industry: 'saas',
        tones: ['precise'],
        languages: [lang]
      });
      expect(
        JAPANESE_ONLY_FONTS.has(bundle.font.id),
        `Language "${lang}" wrongly got Japanese pairing "${bundle.font.id}"`
      ).toBe(false);

      const proposals = proposeDirections({
        product: 'Regional App',
        audience: 'local users',
        industry: 'editorial',
        tones: ['editorial'],
        languages: [lang]
      });
      expect(proposals).toHaveLength(3);
      for (const p of proposals) {
        expect(
          JAPANESE_ONLY_FONTS.has(p.font.id),
          `Direction for "${lang}" wrongly proposed Japanese pairing "${p.font.id}"`
        ).toBe(false);
      }
    }
  });

  it('emits script-specific Fontsource subsets for zh, zh-Hant, and ko', () => {
    const scCss = exportCssVariables(
      selectSystemBundle({ industry: 'editorial', languages: ['zh'] })
    );
    expect(scCss).toContain('-chinese-simplified-');

    const tcCss = exportCssVariables(
      selectSystemBundle({ industry: 'editorial', languages: ['zh-Hant'] })
    );
    expect(tcCss).toContain('-chinese-traditional-');

    const koCss = exportCssVariables(
      selectSystemBundle({ industry: 'editorial', languages: ['ko'] })
    );
    expect(koCss).toContain('-korean-');
  });

  it('never proposes decorative or brush calligraphy CJK display fonts for serious briefs (Round 3 Item 3)', () => {
    const DECORATIVE_CJK_DISPLAY_IDS = new Set([
      'ma-shan-zheng-noto-sc',
      'zcool-xiaowei-noto-sc',
      'lxgw-wenkai-noto-tc'
    ]);

    const seriousBriefs = [
      { industry: 'fintech' as const, tones: ['precise' as const] },
      { industry: 'legal' as const, tones: ['authoritative' as const] },
      { industry: 'healthcare' as const, tones: ['calm' as const] },
      { industry: 'saas' as const, tones: ['precise' as const] }
    ];

    for (const lang of ['zh', 'zh-Hant', 'ja', 'ko']) {
      for (const brief of seriousBriefs) {
        const proposals = proposeDirections({
          product: 'Meridian Ledger',
          audience: 'enterprise finance teams',
          industry: brief.industry,
          tones: brief.tones,
          languages: [lang]
        });

        expect(proposals).toHaveLength(3);
        const fontIds = new Set(proposals.map((p) => p.font.id));
        expect(fontIds.size).toBe(3);

        for (const p of proposals) {
          expect(
            DECORATIVE_CJK_DISPLAY_IDS.has(p.font.id),
            `Serious ${lang} brief (${brief.industry}/${brief.tones.join(',')}) wrongly proposed decorative display font "${p.font.id}"`
          ).toBe(false);
        }
      }
    }

    // Decorative CJK display pairings must be accurately categorized as display and still available when the brief suits them
    const fonts = loadFonts();
    const maShan = fonts.find((f) => f.id === 'ma-shan-zheng-noto-sc');
    expect(maShan?.heading.category).toBe('display');

    const expressiveZh = proposeDirections({
      product: 'Ink & Tea House',
      audience: 'cultural diners',
      industry: 'restaurant',
      tones: ['avant-garde', 'organic'],
      languages: ['zh']
    });
    expect(expressiveZh.some((p) => p.font.id === 'ma-shan-zheng-noto-sc')).toBe(true);
  });
});
