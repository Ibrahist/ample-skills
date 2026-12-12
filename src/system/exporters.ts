import type { ScriptTag } from '../schemas/common.js';
import type { SemanticColorSet } from '../schemas/palette.js';
import { checkPaletteContrast, oklchToHex } from './contrast.js';
import type { ResolvedFontSpec, SystemBundle } from './selector.js';

export type FontLoadingMode = 'self-hosted' | 'cdn' | 'none';

export interface ExportOptions {
  fontLoading?: FontLoadingMode;
}

/**
 * Maps internal ScriptTag identifiers to real Fontsource subset names and unicode-range values
 * (taken from published @fontsource packages).
 */
export const FONTSOURCE_SUBSETS: Record<
  ScriptTag,
  { subset: string; unicodeRange: string; isCjk?: boolean }
> = {
  latin: {
    subset: 'latin',
    unicodeRange:
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
  },
  'latin-ext': {
    subset: 'latin-ext',
    unicodeRange:
      'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'
  },
  cyrillic: {
    subset: 'cyrillic',
    unicodeRange: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'
  },
  greek: {
    subset: 'greek',
    unicodeRange:
      'U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF'
  },
  vietnamese: {
    subset: 'vietnamese',
    unicodeRange:
      'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB'
  },
  arabic: {
    subset: 'arabic',
    unicodeRange:
      'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+1EE00-1EEFF'
  },
  hebrew: {
    subset: 'hebrew',
    unicodeRange: 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F'
  },
  devanagari: {
    subset: 'devanagari',
    unicodeRange:
      'U+0900-097F, U+1CD0-1CF4, U+1CF7-1CF9, U+200C-200D, U+20A8, U+20B9, U+20F0, U+25CC, U+A830-A839, U+A8E0-A8FF, U+11B00-11B0A'
  },
  thai: {
    subset: 'thai',
    unicodeRange: 'U+02D7, U+0303, U+0331, U+0E01-0E5B, U+200C-200D, U+25CC'
  },
  japanese: {
    subset: 'japanese',
    unicodeRange:
      'U+3000-303F, U+3040-309F, U+30A0-30FF, U+4E00-9FFF, U+FF00-FFEF',
    isCjk: true
  },
  'chinese-simplified': {
    subset: 'chinese-simplified',
    unicodeRange:
      'U+3000-303F, U+4E00-9FFF, U+FF00-FFEF',
    isCjk: true
  },
  'chinese-traditional': {
    subset: 'chinese-traditional',
    unicodeRange:
      'U+3000-303F, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF',
    isCjk: true
  },
  korean: {
    subset: 'korean',
    unicodeRange:
      'U+1100-11FF, U+3130-318F, U+AC00-D7AF, U+FF00-FFEF',
    isCjk: true
  }
};

function resolveSubsetsForFont(
  spec: ResolvedFontSpec,
  requiredScripts: ScriptTag[]
): ScriptTag[] {
  const ordered: ScriptTag[] = [];
  const addIfSupported = (script: ScriptTag) => {
    if (
      !ordered.includes(script) &&
      spec.scripts.includes(script)
    ) {
      ordered.push(script);
    }
  };
  // Put non-Latin required subsets first, then latin-ext, then latin (matches Fontsource ordering)
  for (const s of requiredScripts) {
    if (s !== 'latin' && s !== 'latin-ext') addIfSupported(s);
  }
  if (requiredScripts.includes('latin-ext')) addIfSupported('latin-ext');
  addIfSupported('latin');
  return ordered.length > 0 ? ordered : ['latin'];
}

export interface FontAssetDescriptor {
  family: string;
  subset: string;
  unicodeRange: string;
  filename: string;
  weightCss: string;
  fontsourcePackage: string;
  isCjk: boolean;
}

export function getExpectedFontAssets(
  spec: ResolvedFontSpec,
  weights: number[],
  requiredScripts: ScriptTag[]
): FontAssetDescriptor[] {
  const slug = fontSlug(spec.family);
  const subsets = resolveSubsetsForFont(spec, requiredScripts);
  const descriptors: FontAssetDescriptor[] = [];

  for (const script of subsets) {
    const info = FONTSOURCE_SUBSETS[script];
    // Fontsource variable CJK packages split into ~120 numbered chunks without a single -<subset>-wght file;
    // static @fontsource/<slug> packages ship real <slug>-<subset>-<weight>-normal.woff2 files per weight.
    const useVariable = spec.variable && !info.isCjk;
    const pkg = useVariable ? `@fontsource-variable/${slug}` : `@fontsource/${slug}`;

    if (useVariable) {
      const minW = weights[0] ?? 400;
      const maxW = weights[weights.length - 1] ?? 700;
      descriptors.push({
        family: spec.family,
        subset: info.subset,
        unicodeRange: info.unicodeRange,
        filename: `${slug}-${info.subset}-wght-normal.woff2`,
        weightCss: `${minW} ${maxW}`,
        fontsourcePackage: pkg,
        isCjk: Boolean(info.isCjk)
      });
    } else {
      for (const w of weights) {
        descriptors.push({
          family: spec.family,
          subset: info.subset,
          unicodeRange: info.unicodeRange,
          filename: `${slug}-${info.subset}-${w}-normal.woff2`,
          weightCss: String(w),
          fontsourcePackage: pkg,
          isCjk: Boolean(info.isCjk)
        });
      }
    }
  }

  return descriptors;
}

export function fontSlug(family: string): string {
  return family
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

interface UniqueFontEntry {
  spec: ResolvedFontSpec;
  weights: number[];
}

function collectCatalogFonts(bundle: SystemBundle): UniqueFontEntry[] {
  const map = new Map<string, UniqueFontEntry>();
  const candidates: ResolvedFontSpec[] = [bundle.font.heading, bundle.font.body];
  if (bundle.font.mono) {
    candidates.push(bundle.font.mono);
  }

  for (const spec of candidates) {
    if (spec.suppliedByDesigner) continue;
    const existing = map.get(spec.family);
    if (existing) {
      const merged = new Set([...existing.weights, ...spec.weights]);
      existing.weights = [...merged].sort((a, b) => a - b);
    } else {
      map.set(spec.family, {
        spec,
        weights: [...new Set(spec.weights)].sort((a, b) => a - b)
      });
    }
  }
  return [...map.values()];
}

export function buildGoogleFontsCdnUrl(bundle: SystemBundle): string | null {
  const fonts = collectCatalogFonts(bundle);
  if (fonts.length === 0) return null;
  const params = fonts.map(({ spec, weights }) => {
    const familyParam = spec.family.replace(/\s+/g, '+');
    return `family=${familyParam}:wght@${weights.join(';')}`;
  });
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

export function exportFontFaceCss(
  bundle: SystemBundle,
  mode: FontLoadingMode = 'self-hosted'
): string {
  if (mode === 'none') return '';
  const fonts = collectCatalogFonts(bundle);
  if (fonts.length === 0) return '';

  if (mode === 'cdn') {
    const url = buildGoogleFontsCdnUrl(bundle);
    if (!url) return '';
    return `/* Opt-in CDN Font Loading (--font-loading cdn) */\n@import url("${url}");\n\n`;
  }

  const lines: string[] = [];
  lines.push('/* Self-Hosted Font Loading (default — see ./fonts/FONT_LICENSES.txt) */');
  let hasCjk = false;

  for (const { spec, weights } of fonts) {
    const assets = getExpectedFontAssets(spec, weights, bundle.requiredScripts);
    for (const asset of assets) {
      if (asset.isCjk) hasCjk = true;
      lines.push(`/* ${asset.family} (${asset.subset}) */`);
      lines.push('@font-face {');
      lines.push(`  font-family: "${asset.family}";`);
      lines.push('  font-style: normal;');
      lines.push(`  font-weight: ${asset.weightCss};`);
      lines.push('  font-display: swap;');
      lines.push(`  src: url("./fonts/${asset.filename}") format("woff2");`);
      lines.push(`  unicode-range: ${asset.unicodeRange};`);
      lines.push('}');
    }
  }
  if (hasCjk) {
    lines.push(
      '/* CJK Note: Static @fontsource/<slug> packages provide the monolithic subset .woff2 files above. For smaller production transfers with a bundler, import @fontsource/<slug> directly to use Fontsource\'s ~120 unicode-range sliced chunks. */'
    );
  }
  lines.push('');
  return lines.join('\n');
}

export function exportFontLicenses(bundle: SystemBundle): string {
  const fonts = collectCatalogFonts(bundle);
  const lines: string[] = [];
  lines.push('Self-Hosted Font Licenses & Installation Guide');
  lines.push('==============================================');
  lines.push('');
  lines.push('Generated by ample-system. Keep this license notice alongside your ./fonts/*.woff2 files.');
  lines.push('');

  if (fonts.length === 0) {
    lines.push('All font families were supplied by the designer; verify licenses directly with your font vendor.');
    return lines.join('\n') + '\n';
  }

  for (const { spec, weights } of fonts) {
    const assets = getExpectedFontAssets(spec, weights, bundle.requiredScripts);
    const pkgs = Array.from(new Set(assets.map((a) => a.fontsourcePackage)));
    lines.push(`Font Family: ${spec.family}`);
    lines.push(`  License:     ${spec.license} (${spec.licenseUrl})`);
    lines.push(`  Source:      ${spec.sourceUrl}`);
    lines.push(`  Scripts:     ${spec.scripts.join(', ')}`);
    lines.push(`  Fontsource:  pnpm add ${pkgs.join(' ')}`);
    for (const asset of assets) {
      lines.push(`  Expected file: ./fonts/${asset.filename} (subset: ${asset.subset}, from ${asset.fontsourcePackage}/files/${asset.filename})`);
    }
    if (assets.some((a) => a.isCjk)) {
      lines.push(
        '  CJK Bundler Tip: Fontsource CJK packages also ship ~120 unicode-range sliced chunks via `@import "@fontsource/<slug>"` for smaller incremental downloads.'
      );
    }
    lines.push('');
  }

  lines.push('License Texts:');
  lines.push('- SIL Open Font License 1.1 (OFL-1.1): https://scripts.sil.org/OFL');
  lines.push('- Apache License 2.0 (Apache-2.0): https://www.apache.org/licenses/LICENSE-2.0');
  return lines.join('\n') + '\n';
}

function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function renderColorVars(colors: SemanticColorSet, indent = '  '): string[] {
  return (Object.entries(colors) as Array<[keyof SemanticColorSet, string]>).map(
    ([key, value]) => `${indent}--color-${camelToKebab(key)}: ${value};`
  );
}

export function exportCssVariables(
  bundle: SystemBundle,
  options: ExportOptions = {}
): string {
  const fontLoading = options.fontLoading ?? 'self-hosted';
  const { palette, font, button, icon, scale } = bundle;
  const lines: string[] = [];

  lines.push('/* ==========================================================================');
  lines.push(` * ample-system design tokens`);
  lines.push(` * Palette: ${palette.name} (${palette.id}) — OKLCH semantic light & dark`);
  lines.push(
    ` * Fonts:   ${font.heading.family} (${font.heading.license}) / ${font.body.family} (${font.body.license})${font.mono ? ` / ${font.mono.family} (${font.mono.license})` : ''}`
  );
  lines.push(` * Buttons: ${button.name} (${button.id})`);
  lines.push(` * Icons:   ${icon.name} (${icon.npmPackage}, ${icon.license}, stroke ${icon.defaultStrokeWidth}px)`);
  lines.push(` * Scale:   ${scale.name} (${scale.id})`);
  lines.push(' * ========================================================================== */');
  lines.push('');

  const fontFaceCss = exportFontFaceCss(bundle, fontLoading);
  if (fontFaceCss) {
    lines.push(fontFaceCss.trimEnd());
    lines.push('');
  }

  lines.push(':root {');
  lines.push('  color-scheme: light dark;');
  lines.push('');
  lines.push('  /* Semantic Colours (Light) */');
  lines.push(...renderColorVars(palette.light));
  lines.push('');
  lines.push('  /* Typography */');
  lines.push(`  --font-heading: ${font.heading.fallbackStack};`);
  lines.push(`  --font-body: ${font.body.fallbackStack};`);
  if (font.mono) {
    lines.push(`  --font-mono: ${font.mono.fallbackStack};`);
  }
  lines.push(`  --text-xs: ${font.scale.steps.xs};`);
  lines.push(`  --text-sm: ${font.scale.steps.sm};`);
  lines.push(`  --text-base: ${font.scale.steps.base};`);
  lines.push(`  --text-lg: ${font.scale.steps.lg};`);
  lines.push(`  --text-xl: ${font.scale.steps.xl};`);
  lines.push(`  --text-2xl: ${font.scale.steps['2xl']};`);
  lines.push(`  --text-3xl: ${font.scale.steps['3xl']};`);
  lines.push(`  --text-4xl: ${font.scale.steps['4xl']};`);
  lines.push(`  --leading-tight: ${font.lineHeights.tight};`);
  lines.push(`  --leading-normal: ${font.lineHeights.normal};`);
  lines.push(`  --leading-relaxed: ${font.lineHeights.relaxed};`);
  lines.push(`  --tracking-heading: ${font.letterSpacing.heading};`);
  lines.push(`  --tracking-body: ${font.letterSpacing.body};`);
  lines.push(`  --tracking-eyebrow: ${font.letterSpacing.eyebrow};`);
  lines.push('');
  lines.push('  /* Spacing */');
  for (const [step, value] of Object.entries(scale.spacing)) {
    lines.push(`  --space-${step}: ${value};`);
  }
  lines.push('');
  lines.push('  /* Radii */');
  for (const [step, value] of Object.entries(scale.radius)) {
    lines.push(`  --radius-${step}: ${value};`);
  }
  lines.push('');
  lines.push('  /* Shadows */');
  for (const [step, value] of Object.entries(scale.shadow)) {
    lines.push(`  --shadow-${step}: ${value};`);
  }
  lines.push('');
  lines.push('  /* Motion */');
  lines.push(`  --duration-fast: ${scale.motion.durationFast};`);
  lines.push(`  --duration-normal: ${scale.motion.durationNormal};`);
  lines.push(`  --duration-slow: ${scale.motion.durationSlow};`);
  lines.push(`  --ease-standard: ${scale.motion.easingStandard};`);
  lines.push(`  --ease-emphasized: ${scale.motion.easingEmphasized};`);
  lines.push('');
  lines.push('  /* Buttons */');
  lines.push(`  --btn-radius: ${button.radius};`);
  lines.push(`  --btn-font-weight: ${button.fontWeight};`);
  lines.push(`  --btn-tracking: ${button.letterSpacing};`);
  lines.push(`  --btn-transition: ${button.transition};`);
  lines.push(`  --btn-sm-height: ${button.sizes.sm.height};`);
  lines.push(`  --btn-sm-px: ${button.sizes.sm.paddingX};`);
  lines.push(`  --btn-md-height: ${button.sizes.md.height};`);
  lines.push(`  --btn-md-px: ${button.sizes.md.paddingX};`);
  lines.push(`  --btn-lg-height: ${button.sizes.lg.height};`);
  lines.push(`  --btn-lg-px: ${button.sizes.lg.paddingX};`);
  lines.push('');
  lines.push('  /* Icons (single cohesive set per project) */');
  lines.push(`  --icon-stroke: ${icon.defaultStrokeWidth};`);
  lines.push(`  --icon-sm: ${icon.sizes.sm}px;`);
  lines.push(`  --icon-md: ${icon.sizes.md}px;`);
  lines.push(`  --icon-lg: ${icon.sizes.lg}px;`);
  lines.push(`  --icon-xl: ${icon.sizes.xl}px;`);
  lines.push('}');
  lines.push('');

  lines.push('[data-theme="dark"] {');
  lines.push(...renderColorVars(palette.dark));
  lines.push('}');
  lines.push('');

  lines.push('@media (prefers-color-scheme: dark) {');
  lines.push('  :root:not([data-theme="light"]) {');
  lines.push(...renderColorVars(palette.dark, '    '));
  lines.push('  }');
  lines.push('}');
  lines.push('');

  // Button component rules for all 4 variants and all 6 states
  lines.push('/* Button Component Tokens (primary, secondary, tertiary, destructive) */');
  lines.push('.btn {');
  lines.push('  display: inline-flex;');
  lines.push('  align-items: center;');
  lines.push('  justify-content: center;');
  lines.push(`  gap: ${button.sizes.md.gap};`);
  lines.push('  min-height: var(--btn-md-height);');
  lines.push(`  padding: ${button.sizes.md.paddingY} var(--btn-md-px);`);
  lines.push('  border-radius: var(--btn-radius);');
  lines.push('  font-family: var(--font-body);');
  lines.push(`  font-size: ${button.sizes.md.fontSize};`);
  lines.push('  font-weight: var(--btn-font-weight);');
  lines.push('  letter-spacing: var(--btn-tracking);');
  lines.push('  text-decoration: none;');
  lines.push('  cursor: pointer;');
  lines.push('  transition: var(--btn-transition);');
  lines.push('}');
  lines.push('');
  lines.push(`.btn-sm { min-height: var(--btn-sm-height); padding: ${button.sizes.sm.paddingY} var(--btn-sm-px); font-size: ${button.sizes.sm.fontSize}; gap: ${button.sizes.sm.gap}; }`);
  lines.push(`.btn-lg { min-height: var(--btn-lg-height); padding: ${button.sizes.lg.paddingY} var(--btn-lg-px); font-size: ${button.sizes.lg.fontSize}; gap: ${button.sizes.lg.gap}; }`);
  lines.push('');

  const variantEntries = Object.entries(button.variants) as Array<
    [keyof typeof button.variants, (typeof button.variants)['primary']]
  >;
  for (const [variantName, spec] of variantEntries) {
    lines.push(`.btn-${variantName} {`);
    lines.push(`  background: ${spec.default.background};`);
    lines.push(`  color: ${spec.default.color};`);
    lines.push(`  border: ${spec.default.border};`);
    lines.push(`  box-shadow: ${spec.default.shadow};`);
    lines.push('}');
    lines.push(`.btn-${variantName}:hover:not(:disabled):not([aria-busy="true"]) {`);
    lines.push(`  background: ${spec.hover.background};`);
    lines.push(`  color: ${spec.hover.color};`);
    lines.push(`  border: ${spec.hover.border};`);
    lines.push(`  box-shadow: ${spec.hover.shadow};`);
    lines.push('}');
    lines.push(`.btn-${variantName}:focus-visible {`);
    lines.push(`  outline: ${spec.focusVisible.outline ?? '2px solid var(--color-focus-ring)'};`);
    lines.push('  outline-offset: 2px;');
    lines.push('}');
    lines.push(`.btn-${variantName}:active:not(:disabled) {`);
    lines.push(`  background: ${spec.active.background};`);
    lines.push(`  color: ${spec.active.color};`);
    lines.push(`  border: ${spec.active.border};`);
    lines.push(`  box-shadow: ${spec.active.shadow};`);
    lines.push('}');
    lines.push(`.btn-${variantName}:disabled, .btn-${variantName}[aria-disabled="true"] {`);
    lines.push(`  background: ${spec.disabled.background};`);
    lines.push(`  color: ${spec.disabled.color};`);
    lines.push(`  border: ${spec.disabled.border};`);
    lines.push(`  box-shadow: ${spec.disabled.shadow};`);
    lines.push(`  opacity: ${spec.disabled.opacity ?? '0.6'};`);
    lines.push(`  cursor: ${spec.disabled.cursor ?? 'not-allowed'};`);
    lines.push('}');
    lines.push(`.btn-${variantName}[aria-busy="true"] {`);
    lines.push(`  background: ${spec.loading.background};`);
    lines.push(`  color: ${spec.loading.color};`);
    lines.push(`  opacity: ${spec.loading.opacity ?? '0.85'};`);
    lines.push(`  cursor: ${spec.loading.cursor ?? 'progress'};`);
    lines.push('}');
    lines.push('');
  }

  lines.push('/* Reduced-Motion Accessibility Safeguard */');
  lines.push(scale.motion.reducedMotionRule);
  lines.push('');

  return lines.join('\n');
}

export function exportTailwindTheme(bundle: SystemBundle): string {
  const { palette, font, scale } = bundle;
  const lines: string[] = [];

  lines.push('/* Tailwind CSS v4 @theme bridge for ample-system tokens */');
  lines.push('@import "./tokens.css";');
  lines.push('');
  lines.push('@theme {');
  lines.push('  /* Semantic Color Tokens */');
  for (const key of Object.keys(palette.light)) {
    const kebab = camelToKebab(key);
    lines.push(`  --color-${kebab}: var(--color-${kebab});`);
  }
  lines.push('');
  lines.push('  /* Font Families */');
  lines.push('  --font-heading: var(--font-heading);');
  lines.push('  --font-body: var(--font-body);');
  if (font.mono) {
    lines.push('  --font-mono: var(--font-mono);');
  }
  lines.push('');
  lines.push('  /* Radii */');
  for (const key of Object.keys(scale.radius)) {
    lines.push(`  --radius-${key}: var(--radius-${key});`);
  }
  lines.push('');
  lines.push('  /* Shadows */');
  for (const key of Object.keys(scale.shadow)) {
    lines.push(`  --shadow-${key}: var(--shadow-${key});`);
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

export function exportDesignTokensJson(bundle: SystemBundle): string {
  const contrastReport = checkPaletteContrast(bundle.palette);

  const colorTokenMap = (colors: SemanticColorSet) =>
    Object.fromEntries(
      Object.entries(colors).map(([k, v]) => [
        k,
        {
          $type: 'color',
          $value: v,
          $extensions: { 'ample.hexFallback': oklchToHex(v) }
        }
      ])
    );

  const payload = {
    $schema: 'https://tr.designtokens.org/format/',
    meta: {
      generator: 'ample-system',
      paletteId: bundle.palette.id,
      fontPairingId: bundle.font.id,
      buttonPresetId: bundle.button.id,
      iconSetId: bundle.icon.id,
      scalePresetId: bundle.scale.id,
      requiredScripts: bundle.requiredScripts,
      wcag22AAPass: contrastReport.pass,
      suggestions: bundle.suggestionsNote
    },
    color: {
      light: colorTokenMap(bundle.palette.light),
      dark: colorTokenMap(bundle.palette.dark)
    },
    typography: {
      heading: bundle.font.heading,
      body: bundle.font.body,
      mono: bundle.font.mono ?? null,
      scale: bundle.font.scale,
      lineHeights: bundle.font.lineHeights,
      letterSpacing: bundle.font.letterSpacing
    },
    buttons: bundle.button,
    icons: bundle.icon,
    scale: {
      spacing: bundle.scale.spacing,
      radius: bundle.scale.radius,
      shadow: bundle.scale.shadow,
      motion: bundle.scale.motion
    }
  };

  return JSON.stringify(payload, null, 2) + '\n';
}
