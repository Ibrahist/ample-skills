import type {
  ButtonPreset,
  FontPairing,
  IconSet,
  IndustryTag,
  Palette,
  ScalePreset,
  ToneTag
} from '../schemas/index.js';
import { loadAllCatalogs } from '../system/catalogs.js';
import {
  filterFontsForScripts,
  resolveScriptsForLanguages,
  stableTieHash
} from '../system/selector.js';

export interface DirectionBrief {
  product: string;
  audience: string;
  industry: IndustryTag;
  tones: ToneTag[];
  languages?: string[];
  framework?: string;
  existingBrandAssets?: string[];
  excludePaletteIds?: string[];
  excludeFontIds?: string[];
}

export interface DirectionProposal {
  option: 'A' | 'B' | 'C';
  title: string;
  oneLineReason: string;
  layoutArchetype: string;
  palette: Pick<Palette, 'id' | 'name' | 'temperature'>;
  font: Pick<FontPairing, 'id' | 'name'> & {
    licenses: string[];
  };
  button: Pick<ButtonPreset, 'id' | 'name' | 'radius'>;
  icon: Pick<IconSet, 'id' | 'name' | 'license' | 'defaultStrokeWidth'>;
  scale: Pick<ScalePreset, 'id' | 'name'>;
}

const ARCHETYPES: Array<{
  titleSuffix: string;
  layoutArchetype: string;
  preferredButtonId: string;
  preferredScaleId: string;
  toneBias: ToneTag[];
}> = [
  {
    titleSuffix: 'Structured & Crisp',
    layoutArchetype: 'Asymmetric 12-column rail with tight data rhythm and hairline dividers',
    preferredButtonId: 'crisp-utilitarian',
    preferredScaleId: 'compact-precision',
    toneBias: ['precise', 'technical', 'utilitarian', 'minimal']
  },
  {
    titleSuffix: 'Editorial & Tactile',
    layoutArchetype: 'Generous left-rail typography with warm editorial spacing and calm pacing',
    preferredButtonId: 'editorial-hairline',
    preferredScaleId: 'editorial-airy',
    toneBias: ['editorial', 'warm', 'crafted', 'luxurious', 'calm']
  },
  {
    titleSuffix: 'Expressive & Distinct',
    layoutArchetype: 'High-contrast graphic grid with bold scale shifts and decisive focal anchors',
    preferredButtonId: 'tactile-hardware',
    preferredScaleId: 'architectural-sharp',
    toneBias: ['bold', 'brutalist', 'avant-garde', 'playful', 'organic']
  }
];

function scoreItem(
  industries: string[],
  tones: string[],
  targetIndustry: IndustryTag,
  targetTones: ToneTag[],
  biasTones: ToneTag[]
): number {
  let score = 0;
  if (industries.includes(targetIndustry)) score += 5;
  for (const t of targetTones) {
    if (tones.includes(t)) score += 3;
  }
  for (const b of biasTones) {
    if (tones.includes(b)) score += 2;
  }
  return score;
}

export function proposeDirections(brief: DirectionBrief): DirectionProposal[] {
  const catalogs = loadAllCatalogs();
  const scripts = resolveScriptsForLanguages(brief.languages ?? ['en']);
  const usedPalettes = new Set<string>(brief.excludePaletteIds ?? []);
  const usedFonts = new Set<string>(brief.excludeFontIds ?? []);
  const usedTemperatures = new Set<string>();
  const usedHeadingCategories = new Set<string>();

  const scriptFonts = filterFontsForScripts(catalogs.fonts, scripts);
  if (scriptFonts.length === 0) {
    throw new Error(
      `No font pairing in the catalog covers all required scripts [${scripts.join(', ')}] for languages [${(brief.languages ?? ['en']).join(', ')}].`
    );
  }
  const fontPool = scriptFonts;
  const tieSeed = [
    brief.product,
    brief.audience,
    brief.industry,
    brief.tones.join(','),
    scripts.join(',')
  ].join('|');

  const options: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
  const proposals: DirectionProposal[] = [];

  for (let i = 0; i < 3; i++) {
    const archetype = ARCHETYPES[i]!;
    const option = options[i]!;
    const optionSeed = `${tieSeed}|${option}`;

    // Pick a palette not yet used, preferring distinct temperature for true variety
    const availPalettes = catalogs.palettes.filter((p) => !usedPalettes.has(p.id));
    const paletteCandidates = availPalettes.length > 0 ? availPalettes : catalogs.palettes;
    const chosenPalette = [...paletteCandidates].sort((a, b) => {
      const aTempBonus = usedTemperatures.has(a.temperature) ? 0 : 3;
      const bTempBonus = usedTemperatures.has(b.temperature) ? 0 : 3;
      const aScore =
        scoreItem(a.industries, a.tones, brief.industry, brief.tones, archetype.toneBias) +
        aTempBonus;
      const bScore =
        scoreItem(b.industries, b.tones, brief.industry, brief.tones, archetype.toneBias) +
        bTempBonus;
      return bScore - aScore || stableTieHash(optionSeed, a.id) - stableTieHash(optionSeed, b.id);
    })[0]!;
    usedPalettes.add(chosenPalette.id);
    usedTemperatures.add(chosenPalette.temperature);

    // Pick a font pairing not yet used, preferring varied heading categories (serif/sans/display).
    // Only consider display headings when they match the user's brief (industry or tones),
    // unless no other unused script-compatible pairings remain.
    const availFonts = fontPool.filter((f) => !usedFonts.has(f.id));
    const baseFontCandidates = availFonts.length > 0 ? availFonts : fontPool;
    const briefAppropriateFonts = baseFontCandidates.filter(
      (f) =>
        f.heading.category !== 'display' ||
        f.industries.includes(brief.industry) ||
        brief.tones.some((t) => f.tones.includes(t))
    );
    const fontCandidates =
      briefAppropriateFonts.length > 0 ? briefAppropriateFonts : baseFontCandidates;
    const chosenFont = [...fontCandidates].sort((a, b) => {
      const aCatBonus = usedHeadingCategories.has(a.heading.category) ? 0 : 3;
      const bCatBonus = usedHeadingCategories.has(b.heading.category) ? 0 : 3;
      const aScore =
        scoreItem(a.industries, a.tones, brief.industry, brief.tones, archetype.toneBias) +
        aCatBonus;
      const bScore =
        scoreItem(b.industries, b.tones, brief.industry, brief.tones, archetype.toneBias) +
        bCatBonus;
      return bScore - aScore || stableTieHash(optionSeed, a.id) - stableTieHash(optionSeed, b.id);
    })[0]!;
    usedFonts.add(chosenFont.id);
    usedHeadingCategories.add(chosenFont.heading.category);

    // Button, icon, and scale matched to this direction's archetype
    const chosenButton =
      catalogs.buttons.find((b) => b.id === archetype.preferredButtonId) ??
      catalogs.buttons[i % catalogs.buttons.length]!;
    const chosenScale =
      catalogs.scales.find((s) => s.id === archetype.preferredScaleId) ??
      catalogs.scales[i % catalogs.scales.length]!;
    const chosenIcon = [...catalogs.icons].sort((a, b) => {
      const aScore = scoreItem(
        a.industries,
        a.tones,
        brief.industry,
        brief.tones,
        archetype.toneBias
      );
      const bScore = scoreItem(
        b.industries,
        b.tones,
        brief.industry,
        brief.tones,
        archetype.toneBias
      );
      return bScore - aScore || stableTieHash(optionSeed, a.id) - stableTieHash(optionSeed, b.id);
    })[i % catalogs.icons.length]!;

    const licenses = Array.from(
      new Set(
        [
          chosenFont.heading.license,
          chosenFont.body.license,
          chosenFont.mono?.license
        ].filter((x): x is NonNullable<typeof x> => Boolean(x))
      )
    );

    const oneLineReason = `[Suggestion] Pairs ${chosenPalette.name} (${chosenPalette.temperature}) with ${chosenFont.name} to give ${brief.product} a ${archetype.titleSuffix.toLowerCase()} presence built for ${brief.audience}.`;

    proposals.push({
      option,
      title: `${chosenPalette.name} — ${archetype.titleSuffix}`,
      oneLineReason,
      layoutArchetype: archetype.layoutArchetype,
      palette: {
        id: chosenPalette.id,
        name: chosenPalette.name,
        temperature: chosenPalette.temperature
      },
      font: {
        id: chosenFont.id,
        name: chosenFont.name,
        licenses
      },
      button: {
        id: chosenButton.id,
        name: chosenButton.name,
        radius: chosenButton.radius
      },
      icon: {
        id: chosenIcon.id,
        name: chosenIcon.name,
        license: chosenIcon.license,
        defaultStrokeWidth: chosenIcon.defaultStrokeWidth
      },
      scale: {
        id: chosenScale.id,
        name: chosenScale.name
      }
    });
  }

  return proposals;
}
