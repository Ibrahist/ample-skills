import { describe, expect, it } from 'vitest';
import { proposeDirections } from '../src/direction/index.js';
import { IndustryTagSchema, ToneTagSchema } from '../src/schemas/common.js';
import { loadFonts, selectSystemBundle } from '../src/system/index.js';

const NON_LATIN_SCRIPTS = new Set([
  'arabic',
  'hebrew',
  'devanagari',
  'thai',
  'japanese',
  'chinese-simplified',
  'chinese-traditional',
  'korean'
]);

function isScriptSpecificPairing(pairing: {
  id: string;
  heading: { scripts: string[] };
  body: { scripts: string[] };
}): boolean {
  // A pairing whose primary target script is Arabic, Hebrew, Devanagari, Thai, or CJK
  const bothCover = (s: string) =>
    pairing.heading.scripts.includes(s) && pairing.body.scripts.includes(s);
  return [...NON_LATIN_SCRIPTS].some((s) => bothCover(s));
}

describe('Latin-first font selection and non-alphabetical tie-breaking (Item 1)', () => {
  const fonts = loadFonts();
  const fontMap = new Map(fonts.map((f) => [f.id, f]));

  it('never picks a script-specific pairing when generate-system runs with default options (no industry/tone)', () => {
    const bundle = selectSystemBundle({ languages: ['en'] });
    const raw = fontMap.get(bundle.font.id)!;
    expect(
      isScriptSpecificPairing(raw),
      `Default English selection picked script-specific font "${bundle.font.id}"`
    ).toBe(false);
  });

  it('never picks a script-specific pairing across ALL 320 industry x tone combinations for en', () => {
    const violations: string[] = [];
    for (const industry of IndustryTagSchema.options) {
      for (const tone of ToneTagSchema.options) {
        const bundle = selectSystemBundle({
          industry,
          tones: [tone],
          languages: ['en']
        });
        const raw = fontMap.get(bundle.font.id)!;
        if (isScriptSpecificPairing(raw)) {
          violations.push(`system(${industry}, ${tone}) -> ${bundle.font.id}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('never proposes a script-specific pairing across ALL 320 industry x tone combinations in ample-direction for en', () => {
    const violations: string[] = [];
    for (const industry of IndustryTagSchema.options) {
      for (const tone of ToneTagSchema.options) {
        const proposals = proposeDirections({
          product: 'Demo',
          audience: 'users',
          industry,
          tones: [tone],
          languages: ['en']
        });
        for (const p of proposals) {
          const raw = fontMap.get(p.font.id)!;
          if (isScriptSpecificPairing(raw)) {
            violations.push(`direction(${industry}, ${tone}, ${p.option}) -> ${p.font.id}`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('does not break ties alphabetically (different briefs with same score do not all collapse to "a*" IDs)', () => {
    const picked = new Set<string>();
    for (const industry of ['saas', 'restaurant', 'portfolio', 'healthcare', 'climate'] as const) {
      const b = selectSystemBundle({ industry, tones: ['calm'], languages: ['en'] });
      picked.add(b.font.id);
    }
    // Should not collapse into just 1-2 'a*' alphabetical winners
    expect(picked.size).toBeGreaterThanOrEqual(3);
  });
});
