#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IndustryTag, ToneTag } from '../schemas/common.js';
import { checkPaletteContrast } from '../system/contrast.js';
import {
  exportCssVariables,
  exportDesignTokensJson,
  exportFontLicenses,
  exportTailwindTheme,
  type FontLoadingMode
} from '../system/exporters.js';
import { selectSystemBundle } from '../system/selector.js';
import { resolveUserPath } from '../utils/paths.js';

function main(): void {
  const args = process.argv.slice(2);
  let industry: IndustryTag | undefined;
  const tones: ToneTag[] = [];
  let languages: string[] = ['en'];
  let paletteId: string | undefined;
  let fontId: string | undefined;
  let buttonId: string | undefined;
  let iconId: string | undefined;
  let scaleId: string | undefined;
  let excludePaletteIds: string[] = [];
  let excludeFontIds: string[] = [];
  let primaryOklch: string | undefined;
  let headingFont: string | undefined;
  let bodyFont: string | undefined;
  let format: 'css' | 'tailwind' | 'json' | 'all' = 'css';
  let fontLoading: FontLoadingMode = 'self-hosted';
  let outDir: string | undefined;
  let force = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    const next = args[i + 1];
    if (arg === '--industry' && next) {
      industry = next as IndustryTag;
      i++;
    } else if (arg === '--tone' && next) {
      tones.push(...(next.split(',').map((t) => t.trim()) as ToneTag[]));
      i++;
    } else if (arg === '--languages' && next) {
      languages = next.split(',').map((l) => l.trim());
      i++;
    } else if (arg === '--palette' && next) {
      paletteId = next;
      i++;
    } else if (arg === '--font' && next) {
      fontId = next;
      i++;
    } else if (arg === '--button' && next) {
      buttonId = next;
      i++;
    } else if (arg === '--icon' && next) {
      iconId = next;
      i++;
    } else if (arg === '--scale' && next) {
      scaleId = next;
      i++;
    } else if (arg === '--exclude-palettes' && next) {
      excludePaletteIds = next.split(',').map((s) => s.trim());
      i++;
    } else if (arg === '--exclude-fonts' && next) {
      excludeFontIds = next.split(',').map((s) => s.trim());
      i++;
    } else if (arg === '--brand-primary' && next) {
      primaryOklch = next;
      i++;
    } else if (arg === '--brand-heading-font' && next) {
      headingFont = next;
      i++;
    } else if (arg === '--brand-body-font' && next) {
      bodyFont = next;
      i++;
    } else if (arg === '--format' && next) {
      if (next === 'css' || next === 'tailwind' || next === 'json' || next === 'all') {
        format = next;
      }
      i++;
    } else if (arg === '--font-loading' && next) {
      if (next === 'self-hosted' || next === 'cdn' || next === 'none') {
        fontLoading = next;
      }
      i++;
    } else if (arg === '--out' && next) {
      outDir = next;
      i++;
    } else if (arg === '--force') {
      force = true;
    }
  }

  const bundle = selectSystemBundle({
    industry,
    tones,
    languages,
    paletteId,
    fontId,
    buttonId,
    iconId,
    scaleId,
    excludePaletteIds,
    excludeFontIds,
    designerOverrides: {
      primaryOklch,
      headingFont,
      bodyFont
    }
  });

  const contrast = checkPaletteContrast(bundle.palette);
  if (!contrast.pass) {
    console.error('[ERROR] Selected palette has WCAG 2.2 AA contrast violations:');
    for (const f of contrast.failures) {
      console.error(
        `  - [${f.mode}] ${f.check.pair}: ${f.check.ratio}:1 < ${f.check.required}:1 (${f.check.fg} on ${f.check.bg})`
      );
    }
    if (bundle.companionSuggestions.length > 0) {
      console.error('');
      console.error('Designer color was preserved unchanged. Accessible companion shade suggestions:');
      for (const s of bundle.companionSuggestions) {
        console.error(
          `  - [${s.mode}] ${s.reason}\n    [Suggestion] Use companion shade ${s.oklch} (${s.hex}) — ${s.ratioOnBg}:1 on bg, ${s.ratioOnSurface}:1 on surface.`
        );
      }
    }
    if (!force) {
      console.error('\nNo files were written. Pass --force to write tokens despite contrast failures.');
      process.exit(1);
    }
    process.exitCode = 1;
  }

  const css = exportCssVariables(bundle, { fontLoading });
  const tailwind = exportTailwindTheme(bundle);
  const json = exportDesignTokensJson(bundle);

  if (outDir) {
    const absOut = resolveUserPath(outDir);
    mkdirSync(absOut, { recursive: true });
    if (format === 'css' || format === 'all') {
      writeFileSync(join(absOut, 'tokens.css'), css, 'utf8');
    }
    if (format === 'tailwind' || format === 'all') {
      writeFileSync(join(absOut, 'tailwind-theme.css'), tailwind, 'utf8');
    }
    if (format === 'json' || format === 'all') {
      writeFileSync(join(absOut, 'tokens.json'), json, 'utf8');
    }
    if (fontLoading === 'self-hosted') {
      const fontsDir = join(absOut, 'fonts');
      mkdirSync(fontsDir, { recursive: true });
      writeFileSync(join(fontsDir, 'FONT_LICENSES.txt'), exportFontLicenses(bundle), 'utf8');
    }
    console.log(
      `[OK] Wrote ample-system tokens (${format}) to ${absOut} using palette=${bundle.palette.id}, font=${bundle.font.id}, button=${bundle.button.id}, icon=${bundle.icon.id}, scale=${bundle.scale.id}.`
    );
  } else {
    if (format === 'css') console.log(css);
    else if (format === 'tailwind') console.log(tailwind);
    else if (format === 'json') console.log(json);
    else {
      console.log(css);
      console.log(tailwind);
    }
  }
}

main();
