import type { Palette, SemanticColorSet } from '../schemas/palette.js';

export interface OklchColor {
  l: number; // 0..1
  c: number; // >= 0
  h: number; // 0..360
  alpha: number; // 0..1
}

export interface RgbColor {
  r: number; // 0..1
  g: number; // 0..1
  b: number; // 0..1
}

export interface ContrastCheckResult {
  pair: string;
  fgToken: keyof SemanticColorSet;
  bgToken: keyof SemanticColorSet;
  fg: string;
  bg: string;
  ratio: number;
  required: number;
  pass: boolean;
}

export interface PaletteContrastReport {
  paletteId: string;
  paletteName: string;
  light: ContrastCheckResult[];
  dark: ContrastCheckResult[];
  failures: Array<{ mode: 'light' | 'dark'; check: ContrastCheckResult }>;
  pass: boolean;
}

const OKLCH_PARSE_REGEX =
  /^oklch\(\s*(0(?:\.\d+)?|1(?:\.0+)?|\d{1,3}(?:\.\d+)?%)\s+(0(?:\.\d+)?)\s+(\d{1,3}(?:\.\d+)?)(?:\s*\/\s*(0(?:\.\d+)?|1(?:\.0+)?|\d{1,3}%))?\s*\)$/;

const HEX_PARSE_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function formatOklch(l: number, c: number, h: number): string {
  const rl = Math.max(0, Math.min(1, l)).toFixed(3);
  const rc = Math.max(0, Math.min(0.4, c)).toFixed(3);
  const rh = (((h % 360) + 360) % 360).toFixed(1);
  return `oklch(${rl} ${rc} ${rh})`;
}

function srgbChannelToLinear(channel: number): number {
  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

/**
 * Converts a 3-digit or 6-digit hex color string into a CSS oklch(L C H) string
 * using Björn Ottosson's exact linear sRGB -> OKLab -> OKLCH transform.
 */
export function hexToOklch(hex: string): string {
  const clean = hex.trim();
  if (!HEX_PARSE_REGEX.test(clean)) {
    throw new Error(`Invalid hex color string: "${hex}". Expected #RGB or #RRGGBB.`);
  }
  const digits =
    clean.length === 4
      ? clean
          .slice(1)
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.slice(1);
  const r = srgbChannelToLinear(parseInt(digits.slice(0, 2), 16) / 255);
  const g = srgbChannelToLinear(parseInt(digits.slice(2, 4), 16) / 255);
  const b = srgbChannelToLinear(parseInt(digits.slice(4, 6), 16) / 255);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.sqrt(a * a + bk * bk);
  let H = (Math.atan2(bk, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  if (C < 1e-4) H = 0;

  return formatOklch(L, C, H);
}

/**
 * Accepts either CSS oklch(...) or #RGB/#RRGGBB hex and returns a valid oklch(...) string.
 * Preserves valid OKLCH strings verbatim so designer coordinates are never altered.
 */
export function normalizeColorToOklch(input: string): string {
  const trimmed = input.trim();
  if (OKLCH_PARSE_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (HEX_PARSE_REGEX.test(trimmed)) {
    return hexToOklch(trimmed);
  }
  throw new Error(
    `Invalid color "${input}". Provide a CSS oklch(L C H) value or hex color (#RGB / #RRGGBB).`
  );
}

export function parseOklch(input: string): OklchColor {
  const match = input.trim().match(OKLCH_PARSE_REGEX);
  if (!match) {
    throw new Error(`Invalid OKLCH color string: "${input}"`);
  }
  const rawL = match[1]!;
  const l = rawL.endsWith('%') ? parseFloat(rawL) / 100 : parseFloat(rawL);
  const c = parseFloat(match[2]!);
  const h = parseFloat(match[3]!);
  const rawAlpha = match[4];
  let alpha = 1;
  if (rawAlpha !== undefined) {
    alpha = rawAlpha.endsWith('%') ? parseFloat(rawAlpha) / 100 : parseFloat(rawAlpha);
  }
  return { l, c, h, alpha };
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/**
 * Converts OKLCH to linear sRGB using Björn Ottosson's exact OKLab matrices.
 */
export function oklchToLinearSrgb(color: OklchColor): RgbColor {
  const hRad = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(hRad);
  const b = color.c * Math.sin(hRad);

  const l_ = color.l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = color.l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = color.l - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: clamp01(r),
    g: clamp01(g),
    b: clamp01(bl)
  };
}

function linearToSrgbChannel(channel: number): number {
  const c = clamp01(channel);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function oklchToHex(input: string): string {
  const lin = oklchToLinearSrgb(parseOklch(input));
  const r = Math.round(linearToSrgbChannel(lin.r) * 255);
  const g = Math.round(linearToSrgbChannel(lin.g) * 255);
  const b = Math.round(linearToSrgbChannel(lin.b) * 255);
  return (
    '#' +
    [r, g, b]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * WCAG 2.2 relative luminance from linear sRGB channels.
 */
export function relativeLuminance(color: OklchColor): number {
  const lin = oklchToLinearSrgb(color);
  return 0.2126 * lin.r + 0.7152 * lin.g + 0.0722 * lin.b;
}

/**
 * WCAG 2.2 contrast ratio between two OKLCH strings.
 */
export function contrastRatio(fgOklch: string, bgOklch: string): number {
  const l1 = relativeLuminance(parseOklch(fgOklch));
  const l2 = relativeLuminance(parseOklch(bgOklch));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const REQUIRED_PAIRS: Array<{
  fgToken: keyof SemanticColorSet;
  bgToken: keyof SemanticColorSet;
  required: number;
  label: string;
}> = [
  // Normal text pairs (WCAG 2.2 AA >= 4.5:1)
  { fgToken: 'text', bgToken: 'bg', required: 4.5, label: 'text on bg' },
  { fgToken: 'text', bgToken: 'surface', required: 4.5, label: 'text on surface' },
  { fgToken: 'text', bgToken: 'surfaceMuted', required: 4.5, label: 'text on surfaceMuted' },
  { fgToken: 'textMuted', bgToken: 'bg', required: 4.5, label: 'textMuted on bg' },
  { fgToken: 'textMuted', bgToken: 'surface', required: 4.5, label: 'textMuted on surface' },
  { fgToken: 'onPrimary', bgToken: 'primary', required: 4.5, label: 'onPrimary on primary' },
  { fgToken: 'onPrimary', bgToken: 'primaryHover', required: 4.5, label: 'onPrimary on primaryHover' },
  { fgToken: 'onPrimary', bgToken: 'primaryActive', required: 4.5, label: 'onPrimary on primaryActive' },
  { fgToken: 'onSecondary', bgToken: 'secondary', required: 4.5, label: 'onSecondary on secondary' },
  { fgToken: 'onSecondary', bgToken: 'secondaryHover', required: 4.5, label: 'onSecondary on secondaryHover' },
  { fgToken: 'onAccent', bgToken: 'accent', required: 4.5, label: 'onAccent on accent' },
  { fgToken: 'onDanger', bgToken: 'danger', required: 4.5, label: 'onDanger on danger' },
  { fgToken: 'onDanger', bgToken: 'dangerHover', required: 4.5, label: 'onDanger on dangerHover' },
  { fgToken: 'onSuccess', bgToken: 'success', required: 4.5, label: 'onSuccess on success' },
  { fgToken: 'onWarning', bgToken: 'warning', required: 4.5, label: 'onWarning on warning' },
  // Non-text UI controls & focus indicators (WCAG 2.2 AA >= 3.0:1)
  { fgToken: 'primary', bgToken: 'bg', required: 3.0, label: 'primary control on bg' },
  { fgToken: 'primary', bgToken: 'surface', required: 3.0, label: 'primary control on surface' },
  { fgToken: 'danger', bgToken: 'bg', required: 3.0, label: 'danger control on bg' },
  { fgToken: 'borderStrong', bgToken: 'bg', required: 3.0, label: 'borderStrong on bg' },
  { fgToken: 'borderStrong', bgToken: 'surface', required: 3.0, label: 'borderStrong on surface' },
  { fgToken: 'focusRing', bgToken: 'bg', required: 3.0, label: 'focusRing on bg' },
  { fgToken: 'focusRing', bgToken: 'surface', required: 3.0, label: 'focusRing on surface' }
];

export function checkSemanticColorSet(colors: SemanticColorSet): ContrastCheckResult[] {
  return REQUIRED_PAIRS.map(({ fgToken, bgToken, required, label }) => {
    const fg = colors[fgToken];
    const bg = colors[bgToken];
    const ratio = contrastRatio(fg, bg);
    return {
      pair: label,
      fgToken,
      bgToken,
      fg,
      bg,
      ratio: Math.round(ratio * 100) / 100,
      required,
      pass: ratio >= required
    };
  });
}

export function checkPaletteContrast(palette: Palette): PaletteContrastReport {
  const light = checkSemanticColorSet(palette.light);
  const dark = checkSemanticColorSet(palette.dark);

  const failures: Array<{ mode: 'light' | 'dark'; check: ContrastCheckResult }> = [];
  for (const check of light) {
    if (!check.pass) failures.push({ mode: 'light', check });
  }
  for (const check of dark) {
    if (!check.pass) failures.push({ mode: 'dark', check });
  }

  return {
    paletteId: palette.id,
    paletteName: palette.name,
    light,
    dark,
    failures,
    pass: failures.length === 0
  };
}

export interface CompanionShadeSuggestion {
  mode: 'light' | 'dark';
  oklch: string;
  hex: string;
  ratioOnBg: number;
  ratioOnSurface: number;
  reason: string;
}

function tuneColorAlongHue(
  h: number,
  c: number,
  startL: number,
  direction: 'darker' | 'lighter',
  against: string[],
  minRatio: number
): string {
  let l = startL;
  const step = direction === 'darker' ? -0.01 : 0.01;
  for (let i = 0; i < 95; i++) {
    const candidate = formatOklch(l, c, h);
    if (against.every((bg) => contrastRatio(candidate, bg) >= minRatio)) {
      return candidate;
    }
    l += step;
    if (l <= 0.04 || l >= 0.98) break;
  }
  return formatOklch(direction === 'darker' ? 0.18 : 0.92, Math.min(c, 0.04), h);
}

/**
 * Derives primaryHover, primaryActive, onPrimary, and focusRing from an exact designer brand color
 * without ever mutating the designer's primary color itself.
 */
export function deriveBrandPrimaryRoles(
  brandOklch: string,
  modeColors: SemanticColorSet,
  mode: 'light' | 'dark'
): {
  updated: SemanticColorSet;
  companionSuggestion?: CompanionShadeSuggestion;
} {
  const parsed = parseOklch(brandOklch);
  const updated: SemanticColorSet = { ...modeColors, primary: brandOklch };

  const lightInk = formatOklch(0.985, 0.005, parsed.h);
  const darkInk = formatOklch(0.145, 0.012, parsed.h);
  const pureWhite = formatOklch(1, 0, 0);
  const pureBlack = formatOklch(0, 0, 0);

  const rLight = contrastRatio(lightInk, brandOklch);
  const rDark = contrastRatio(darkInk, brandOklch);
  let onPrimary = rLight >= rDark ? lightInk : darkInk;
  let isDarkText = onPrimary === darkInk;

  // Fall back to pure white or pure black when tinted inks fall short of WCAG 2.2 AA (4.5:1)
  if (Math.max(rLight, rDark) < 4.5) {
    const rPureWhite = contrastRatio(pureWhite, brandOklch);
    const rPureBlack = contrastRatio(pureBlack, brandOklch);
    if (rPureBlack >= rPureWhite) {
      onPrimary = pureBlack;
      isDarkText = true;
    } else {
      onPrimary = pureWhite;
      isDarkText = false;
    }
  }
  updated.onPrimary = onPrimary;

  const safeDir: 'darker' | 'lighter' = isDarkText ? 'lighter' : 'darker';
  const naturalDelta = mode === 'light' ? -0.05 : 0.05;
  const hoverNatural = formatOklch(Math.max(0.06, Math.min(0.95, parsed.l + naturalDelta)), parsed.c, parsed.h);
  const activeNatural = formatOklch(Math.max(0.04, Math.min(0.97, parsed.l + naturalDelta * 1.8)), parsed.c, parsed.h);

  updated.primaryHover =
    contrastRatio(onPrimary, hoverNatural) >= 4.5
      ? hoverNatural
      : tuneColorAlongHue(
          parsed.h,
          parsed.c,
          Math.max(0.06, Math.min(0.95, parsed.l + (safeDir === 'lighter' ? 0.05 : -0.05))),
          safeDir,
          [onPrimary],
          4.5
        );

  updated.primaryActive =
    contrastRatio(onPrimary, activeNatural) >= 4.5
      ? activeNatural
      : tuneColorAlongHue(
          parsed.h,
          parsed.c,
          Math.max(0.04, Math.min(0.97, parsed.l + (safeDir === 'lighter' ? 0.09 : -0.09))),
          safeDir,
          [onPrimary],
          4.5
        );

  // Derive focusRing along the brand hue so it always meets >= 3.0:1 against bg and surface
  const focusDir: 'darker' | 'lighter' = mode === 'light' ? 'darker' : 'lighter';
  updated.focusRing = tuneColorAlongHue(
    parsed.h,
    Math.max(parsed.c, 0.08),
    parsed.l,
    focusDir,
    [modeColors.bg, modeColors.surface],
    3.2
  );

  // Check if the designer's untouched primary passes >= 3.0:1 on bg & surface
  const ratioOnBg = Math.round(contrastRatio(brandOklch, modeColors.bg) * 100) / 100;
  const ratioOnSurface = Math.round(contrastRatio(brandOklch, modeColors.surface) * 100) / 100;

  let companionSuggestion: CompanionShadeSuggestion | undefined;
  if (ratioOnBg < 3.0 || ratioOnSurface < 3.0) {
    const companion = tuneColorAlongHue(
      parsed.h,
      parsed.c,
      parsed.l,
      focusDir,
      [modeColors.bg, modeColors.surface],
      3.5
    );
    const compBg = Math.round(contrastRatio(companion, modeColors.bg) * 100) / 100;
    const compSurf = Math.round(contrastRatio(companion, modeColors.surface) * 100) / 100;
    companionSuggestion = {
      mode,
      oklch: companion,
      hex: oklchToHex(companion),
      ratioOnBg: compBg,
      ratioOnSurface: compSurf,
      reason: `Designer primary ${brandOklch} (${oklchToHex(brandOklch)}) has ${ratioOnBg}:1 on ${mode} bg and ${ratioOnSurface}:1 on ${mode} surface (WCAG 2.2 AA requires >= 3.0:1 for UI controls).`
    };
  }

  return { updated, companionSuggestion };
}
