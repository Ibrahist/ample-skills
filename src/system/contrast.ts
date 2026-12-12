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
