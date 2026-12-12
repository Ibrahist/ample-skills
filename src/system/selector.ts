import type {
  ButtonPreset,
  FontPairing,
  FontSpec,
  IconSet,
  IndustryTag,
  Palette,
  ScalePreset,
  ScriptTag,
  ToneTag
} from '../schemas/index.js';
import { loadAllCatalogs } from './catalogs.js';
import {
  deriveBrandPrimaryRoles,
  normalizeColorToOklch,
  type CompanionShadeSuggestion
} from './contrast.js';

export interface SelectionRequest {
  industry?: IndustryTag;
  tones?: ToneTag[];
  languages?: string[];
  paletteId?: string;
  fontId?: string;
  buttonId?: string;
  iconId?: string;
  scaleId?: string;
  excludePaletteIds?: string[];
  excludeFontIds?: string[];
  designerOverrides?: {
    primaryOklch?: string;
    headingFont?: string;
    bodyFont?: string;
    iconSetId?: string;
  };
}

export const DESIGNER_FONT_UNKNOWN = 'unknown, supplied by designer' as const;

export interface ResolvedFontSpec
  extends Omit<FontSpec, 'license' | 'licenseUrl' | 'sourceUrl' | 'scripts'> {
  license: FontSpec['license'] | typeof DESIGNER_FONT_UNKNOWN;
  licenseUrl: string | null;
  sourceUrl: string | null;
  scripts: Array<ScriptTag | typeof DESIGNER_FONT_UNKNOWN>;
  suppliedByDesigner?: boolean;
}

export interface ResolvedFontPairing
  extends Omit<FontPairing, 'heading' | 'body' | 'mono'> {
  heading: ResolvedFontSpec;
  body: ResolvedFontSpec;
  mono?: ResolvedFontSpec;
}

export interface SystemBundle {
  palette: Palette;
  font: ResolvedFontPairing;
  button: ButtonPreset;
  icon: IconSet;
  scale: ScalePreset;
  requiredScripts: ScriptTag[];
  designerOverrides: NonNullable<SelectionRequest['designerOverrides']>;
  suggestionsNote: string[];
  companionSuggestions: CompanionShadeSuggestion[];
}

const LANGUAGE_TO_SCRIPTS: Record<string, ScriptTag[]> = {
  en: ['latin'],
  es: ['latin', 'latin-ext'],
  fr: ['latin', 'latin-ext'],
  de: ['latin', 'latin-ext'],
  it: ['latin', 'latin-ext'],
  pt: ['latin', 'latin-ext'],
  nl: ['latin', 'latin-ext'],
  sv: ['latin', 'latin-ext'],
  pl: ['latin', 'latin-ext'],
  cs: ['latin', 'latin-ext'],
  tr: ['latin', 'latin-ext'],
  sw: ['latin'],
  vi: ['latin', 'vietnamese'],
  ru: ['cyrillic'],
  uk: ['cyrillic'],
  bg: ['cyrillic'],
  sr: ['cyrillic'],
  el: ['greek'],
  ar: ['arabic'],
  fa: ['arabic'],
  he: ['hebrew'],
  hi: ['devanagari'],
  mr: ['devanagari'],
  ne: ['devanagari'],
  ja: ['japanese'],
  zh: ['chinese-simplified'],
  'zh-hans': ['chinese-simplified'],
  'zh-cn': ['chinese-simplified'],
  'zh-sg': ['chinese-simplified'],
  'zh-hant': ['chinese-traditional'],
  'zh-tw': ['chinese-traditional'],
  'zh-hk': ['chinese-traditional'],
  'zh-mo': ['chinese-traditional'],
  ko: ['korean'],
  th: ['thai']
};

export const SUPPORTED_LANGUAGES = Object.keys(LANGUAGE_TO_SCRIPTS).sort();

export function resolveScriptsForLanguages(languages: string[] = ['en']): ScriptTag[] {
  const scripts = new Set<ScriptTag>();
  const unknown: string[] = [];

  for (const rawLang of languages) {
    const trimmed = rawLang.trim().toLowerCase().replace(/_/g, '-');
    if (!trimmed) continue;
    // Check full normalized BCP-47 tag first (e.g. zh-hant, zh-tw, zh-hans) before falling back to primary subtag
    const baseCode = trimmed.split('-')[0] ?? '';
    const mapped = LANGUAGE_TO_SCRIPTS[trimmed] ?? LANGUAGE_TO_SCRIPTS[baseCode];
    if (!mapped) {
      unknown.push(rawLang.trim());
      continue;
    }
    for (const script of mapped) scripts.add(script);
  }

  if (unknown.length > 0) {
    throw new Error(
      `Unknown language code(s): ${unknown.join(', ')}. Supported ISO-639-1 codes: ${SUPPORTED_LANGUAGES.join(', ')}.`
    );
  }

  if (scripts.size === 0) scripts.add('latin');
  return [...scripts];
}

export function fontCoversScripts(
  pairing: FontPairing | ResolvedFontPairing,
  requiredScripts: ScriptTag[]
): boolean {
  return requiredScripts.every(
    (script) =>
      pairing.heading.scripts.includes(script) &&
      pairing.body.scripts.includes(script)
  );
}

export const DEDICATED_NON_LATIN_SCRIPTS = new Set<ScriptTag>([
  'arabic',
  'hebrew',
  'devanagari',
  'thai',
  'japanese',
  'chinese-simplified',
  'chinese-traditional',
  'korean'
]);

/**
 * Returns true if a pairing is specifically built for a non-Latin script
 * (Arabic, Hebrew, Devanagari, Thai, or CJK) rather than Latin-first typography.
 */
export function isDedicatedNonLatinPairing(
  pairing: FontPairing | ResolvedFontPairing
): boolean {
  for (const script of DEDICATED_NON_LATIN_SCRIPTS) {
    if (
      pairing.heading.scripts.includes(script) &&
      pairing.body.scripts.includes(script)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Filters font pairings that cover all required scripts and excludes script-specific
 * non-Latin pairings when none of those scripts was requested.
 */
export function filterFontsForScripts(
  fonts: FontPairing[],
  requiredScripts: ScriptTag[]
): FontPairing[] {
  const requestsDedicatedNonLatin = requiredScripts.some((s) =>
    DEDICATED_NON_LATIN_SCRIPTS.has(s)
  );
  return fonts.filter((pairing) => {
    if (!fontCoversScripts(pairing, requiredScripts)) return false;
    if (!requestsDedicatedNonLatin && isDedicatedNonLatinPairing(pairing)) {
      return false;
    }
    return true;
  });
}

/**
 * Deterministic FNV-1a hash for non-alphabetical tie-breaking so different briefs
 * do not collapse onto alphabetically early IDs while identical briefs remain deterministic.
 */
export function stableTieHash(seed: string, itemId: string): number {
  const input = `${seed}::${itemId}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function scoreMatch(
  itemIndustries: string[],
  itemTones: string[],
  industry?: string,
  tones: string[] = []
): number {
  let score = 0;
  if (industry && itemIndustries.includes(industry)) {
    score += 4;
  }
  for (const tone of tones) {
    if (itemTones.includes(tone)) {
      score += 2;
    }
  }
  return score;
}

export function selectSystemBundle(request: SelectionRequest): SystemBundle {
  const catalogs = loadAllCatalogs();
  const tones = request.tones ?? [];
  const requiredScripts = resolveScriptsForLanguages(request.languages ?? ['en']);
  const excludePalettes = new Set(request.excludePaletteIds ?? []);
  const excludeFonts = new Set(request.excludeFontIds ?? []);
  const overrides = request.designerOverrides ?? {};
  const suggestionsNote: string[] = [];
  const companionSuggestions: CompanionShadeSuggestion[] = [];

  const tieSeed = [
    request.industry ?? 'general',
    tones.join(','),
    requiredScripts.join(',')
  ].join('|');

  // 1. Palette selection (with anti-repetition exclusion and non-alphabetical tie-breaking)
  let palette: Palette;
  if (request.paletteId) {
    const found = catalogs.palettes.find((p) => p.id === request.paletteId);
    if (!found) throw new Error(`Unknown palette id: "${request.paletteId}"`);
    palette = structuredClone(found);
  } else {
    const candidates = catalogs.palettes.filter((p) => !excludePalettes.has(p.id));
    const pool = candidates.length > 0 ? candidates : catalogs.palettes;
    const ranked = [...pool].sort(
      (a, b) =>
        scoreMatch(b.industries, b.tones, request.industry, tones) -
          scoreMatch(a.industries, a.tones, request.industry, tones) ||
        stableTieHash(tieSeed, a.id) - stableTieHash(tieSeed, b.id)
    );
    palette = structuredClone(ranked[0]!);
    suggestionsNote.push(
      `[Suggestion] Selected palette "${palette.name}" (${palette.id}) for industry="${request.industry ?? 'general'}" tones=[${tones.join(', ')}].`
    );
  }

  if (overrides.primaryOklch) {
    const normalizedPrimary = normalizeColorToOklch(overrides.primaryOklch);
    const lightDerived = deriveBrandPrimaryRoles(normalizedPrimary, palette.light, 'light');
    const darkDerived = deriveBrandPrimaryRoles(normalizedPrimary, palette.dark, 'dark');
    palette.light = lightDerived.updated;
    palette.dark = darkDerived.updated;
    suggestionsNote.push(
      `[Designer Asset Preserved] Kept designer-provided primary color (${normalizedPrimary}); derived primaryHover, primaryActive, onPrimary, and focusRing along the brand hue for light and dark modes.`
    );
    for (const suggestion of [lightDerived.companionSuggestion, darkDerived.companionSuggestion]) {
      if (suggestion) {
        companionSuggestions.push(suggestion);
        suggestionsNote.push(
          `[Suggestion] ${suggestion.reason} Companion accessible shade for ${suggestion.mode} mode: ${suggestion.oklch} (${suggestion.hex}, ${suggestion.ratioOnBg}:1 on bg, ${suggestion.ratioOnSurface}:1 on surface).`
        );
      }
    }
  }

  // 2. Font pairing selection (Latin-first for Latin briefs + script coverage + anti-repetition)
  let font: FontPairing;
  if (request.fontId) {
    const found = catalogs.fonts.find((f) => f.id === request.fontId);
    if (!found) throw new Error(`Unknown font pairing id: "${request.fontId}"`);
    font = structuredClone(found);
  } else {
    const scriptCompatible = filterFontsForScripts(catalogs.fonts, requiredScripts);
    if (scriptCompatible.length === 0) {
      throw new Error(
        `No font pairing in the catalog covers all required scripts [${requiredScripts.join(', ')}] for languages [${(request.languages ?? ['en']).join(', ')}]. Provide a custom font via --brand-heading-font / --brand-body-font or split language-specific font stacks.`
      );
    }
    const nonExcluded = scriptCompatible.filter((f) => !excludeFonts.has(f.id));
    const pool = nonExcluded.length > 0 ? nonExcluded : scriptCompatible;
    const ranked = [...pool].sort(
      (a, b) =>
        scoreMatch(b.industries, b.tones, request.industry, tones) -
          scoreMatch(a.industries, a.tones, request.industry, tones) ||
        stableTieHash(tieSeed, a.id) - stableTieHash(tieSeed, b.id)
    );
    font = structuredClone(ranked[0]!);
    suggestionsNote.push(
      `[Suggestion] Selected font pairing "${font.name}" (${font.id}, licenses: ${font.heading.license}/${font.body.license}) covering scripts [${requiredScripts.join(', ')}].`
    );
  }

  let resolvedFont: ResolvedFontPairing = structuredClone(font);

  if (overrides.headingFont) {
    const genericFallback =
      resolvedFont.heading.category === 'serif'
        ? 'Georgia, "Times New Roman", serif'
        : '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    resolvedFont = {
      ...resolvedFont,
      heading: {
        ...resolvedFont.heading,
        family: overrides.headingFont,
        fallbackStack: `"${overrides.headingFont}", ${genericFallback}`,
        license: DESIGNER_FONT_UNKNOWN,
        licenseUrl: null,
        sourceUrl: null,
        scripts: [DESIGNER_FONT_UNKNOWN],
        suppliedByDesigner: true
      }
    };
    suggestionsNote.push(
      `[Designer Asset Preserved] Kept designer-provided heading font "${overrides.headingFont}" (license & script coverage: ${DESIGNER_FONT_UNKNOWN}).`
    );
  }
  if (overrides.bodyFont) {
    const genericFallback =
      resolvedFont.body.category === 'serif'
        ? 'Georgia, "Times New Roman", serif'
        : '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    resolvedFont = {
      ...resolvedFont,
      body: {
        ...resolvedFont.body,
        family: overrides.bodyFont,
        fallbackStack: `"${overrides.bodyFont}", ${genericFallback}`,
        license: DESIGNER_FONT_UNKNOWN,
        licenseUrl: null,
        sourceUrl: null,
        scripts: [DESIGNER_FONT_UNKNOWN],
        suppliedByDesigner: true
      }
    };
    suggestionsNote.push(
      `[Designer Asset Preserved] Kept designer-provided body font "${overrides.bodyFont}" (license & script coverage: ${DESIGNER_FONT_UNKNOWN}).`
    );
  }

  // 3. Button preset
  const button = request.buttonId
    ? catalogs.buttons.find((b) => b.id === request.buttonId)
    : [...catalogs.buttons].sort(
        (a, b) =>
          scoreMatch([], b.tones, undefined, tones) -
            scoreMatch([], a.tones, undefined, tones) ||
          stableTieHash(tieSeed, a.id) - stableTieHash(tieSeed, b.id)
      )[0];
  if (!button) throw new Error(`Unknown button preset id: "${request.buttonId}"`);

  // 4. Icon set (strictly ONE set per project)
  const iconId = overrides.iconSetId ?? request.iconId;
  const icon = iconId
    ? catalogs.icons.find((ic) => ic.id === iconId)
    : [...catalogs.icons].sort(
        (a, b) =>
          scoreMatch(b.industries, b.tones, request.industry, tones) -
            scoreMatch(a.industries, a.tones, request.industry, tones) ||
          stableTieHash(tieSeed, a.id) - stableTieHash(tieSeed, b.id)
      )[0];
  if (!icon) throw new Error(`Unknown icon set id: "${iconId}"`);

  // 5. Spacing, radius, shadow & motion scale
  const scale = request.scaleId
    ? catalogs.scales.find((s) => s.id === request.scaleId)
    : [...catalogs.scales].sort(
        (a, b) =>
          scoreMatch([], b.tones, undefined, tones) -
            scoreMatch([], a.tones, undefined, tones) ||
          stableTieHash(tieSeed, a.id) - stableTieHash(tieSeed, b.id)
      )[0];
  if (!scale) throw new Error(`Unknown scale preset id: "${request.scaleId}"`);

  return {
    palette,
    font: resolvedFont,
    button,
    icon,
    scale,
    requiredScripts,
    designerOverrides: overrides,
    suggestionsNote,
    companionSuggestions
  };
}
