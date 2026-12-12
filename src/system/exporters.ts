import type { SemanticColorSet } from '../schemas/palette.js';
import { checkPaletteContrast, oklchToHex } from './contrast.js';
import type { SystemBundle } from './selector.js';

function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function renderColorVars(colors: SemanticColorSet, indent = '  '): string[] {
  return (Object.entries(colors) as Array<[keyof SemanticColorSet, string]>).map(
    ([key, value]) => `${indent}--color-${camelToKebab(key)}: ${value};`
  );
}

export function exportCssVariables(bundle: SystemBundle): string {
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
