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
import {
  CliError,
  handleCliError,
  parseIndustry,
  parseTones,
  requireOptionValue
} from './args.js';

const USAGE = `Usage: ample-system [options]

Generate accessible OKLCH design tokens, typography, button states, icon rules, and scales.

Options:
  --industry <tag>               Target industry tag (e.g. saas, fintech, restaurant, portfolio)
  --tone <t1,t2>                 Comma-separated tone tags (repeatable)
  --languages <l1,l2>            Comma-separated ISO-639-1 language codes (default: en)
  --palette <id>                 Explicit palette ID from palettes.json
  --font <id>                    Explicit font pairing ID from fonts.json
  --button <id>                  Explicit button preset ID from buttons.json
  --icon <id>                    Explicit icon set ID from icons.json
  --scale <id>                   Explicit scale preset ID from scales.json
  --exclude-palettes <id1,id2>   Palette IDs to avoid repeating
  --exclude-fonts <id1,id2>      Font pairing IDs to avoid repeating
  --brand-primary <color>        Designer primary color (oklch(...) or #RGB / #RRGGBB)
  --brand-heading-font <family>  Designer-supplied heading font family
  --brand-body-font <family>     Designer-supplied body font family
  --format <fmt>                 Output format: css | tailwind | json | all (default: css)
  --font-loading <mode>          Font loading: self-hosted | cdn | none (default: self-hosted)
  --out <dir>                    Write token files into directory instead of stdout
  --force                        Write files even if WCAG 2.2 AA contrast checks fail
  -h, --help                     Show this help message
`;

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
    if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      return;
    } else if (arg === '--industry') {
      industry = parseIndustry(requireOptionValue(args, i, '--industry'));
      i++;
    } else if (arg === '--tone') {
      tones.push(...parseTones(requireOptionValue(args, i, '--tone')));
      i++;
    } else if (arg === '--languages') {
      languages = requireOptionValue(args, i, '--languages')
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);
      i++;
    } else if (arg === '--palette') {
      paletteId = requireOptionValue(args, i, '--palette');
      i++;
    } else if (arg === '--font') {
      fontId = requireOptionValue(args, i, '--font');
      i++;
    } else if (arg === '--button') {
      buttonId = requireOptionValue(args, i, '--button');
      i++;
    } else if (arg === '--icon') {
      iconId = requireOptionValue(args, i, '--icon');
      i++;
    } else if (arg === '--scale') {
      scaleId = requireOptionValue(args, i, '--scale');
      i++;
    } else if (arg === '--exclude-palettes') {
      excludePaletteIds = requireOptionValue(args, i, '--exclude-palettes')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      i++;
    } else if (arg === '--exclude-fonts') {
      excludeFontIds = requireOptionValue(args, i, '--exclude-fonts')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      i++;
    } else if (arg === '--brand-primary') {
      primaryOklch = requireOptionValue(args, i, '--brand-primary');
      i++;
    } else if (arg === '--brand-heading-font') {
      headingFont = requireOptionValue(args, i, '--brand-heading-font');
      i++;
    } else if (arg === '--brand-body-font') {
      bodyFont = requireOptionValue(args, i, '--brand-body-font');
      i++;
    } else if (arg === '--format') {
      const val = requireOptionValue(args, i, '--format');
      if (val !== 'css' && val !== 'tailwind' && val !== 'json' && val !== 'all') {
        throw new CliError(
          `Invalid --format "${val}". Valid values: css, tailwind, json, all.`
        );
      }
      format = val;
      i++;
    } else if (arg === '--font-loading') {
      const val = requireOptionValue(args, i, '--font-loading');
      if (val !== 'self-hosted' && val !== 'cdn' && val !== 'none') {
        throw new CliError(
          `Invalid --font-loading "${val}". Valid values: self-hosted, cdn, none.`
        );
      }
      fontLoading = val;
      i++;
    } else if (arg === '--out') {
      outDir = requireOptionValue(args, i, '--out');
      i++;
    } else if (arg === '--force') {
      force = true;
    } else if (arg.startsWith('-')) {
      throw new CliError(`Unknown option "${arg}". Run with --help for usage.`);
    } else {
      throw new CliError(`Unexpected positional argument "${arg}". Run with --help for usage.`);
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

try {
  main();
} catch (error) {
  handleCliError(error);
}
