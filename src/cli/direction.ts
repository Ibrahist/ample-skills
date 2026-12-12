#!/usr/bin/env node
import type { IndustryTag, ToneTag } from '../schemas/common.js';
import { proposeDirections } from '../direction/propose.js';
import {
  CliError,
  handleCliError,
  parseIndustry,
  parseTones,
  requireOptionValue
} from './args.js';

const USAGE = `Usage: ample-direction [options]

Propose 3 clearly different visual design directions tailored to product and audience.

Options:
  --product <name>               Product or site name
  --audience <desc>              Primary audience description
  --industry <tag>               Industry tag (default: saas)
  --tone <t1,t2>                 Comma-separated tone tags (default: precise)
  --languages <l1,l2>            Comma-separated ISO-639-1 language codes (default: en)
  --exclude-palettes <id1,id2>   Palette IDs to avoid repeating
  --exclude-fonts <id1,id2>      Font pairing IDs to avoid repeating
  --json                         Output machine-readable JSON
  -h, --help                     Show this help message
`;

function main(): void {
  const args = process.argv.slice(2);
  let product = 'this product';
  let audience = 'its primary users';
  let industry: IndustryTag = 'saas';
  let tones: ToneTag[] = ['precise'];
  let languages: string[] = ['en'];
  let excludePaletteIds: string[] = [];
  let excludeFontIds: string[] = [];
  let asJson = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === '-h' || arg === '--help') {
      console.log(USAGE);
      return;
    } else if (arg === '--product') {
      product = requireOptionValue(args, i, '--product');
      i++;
    } else if (arg === '--audience') {
      audience = requireOptionValue(args, i, '--audience');
      i++;
    } else if (arg === '--industry') {
      industry = parseIndustry(requireOptionValue(args, i, '--industry'));
      i++;
    } else if (arg === '--tone') {
      tones = parseTones(requireOptionValue(args, i, '--tone'));
      i++;
    } else if (arg === '--languages') {
      languages = requireOptionValue(args, i, '--languages')
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);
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
    } else if (arg === '--json') {
      asJson = true;
    } else if (arg.startsWith('-')) {
      throw new CliError(`Unknown option "${arg}". Run with --help for usage.`);
    } else {
      throw new CliError(`Unexpected positional argument "${arg}". Run with --help for usage.`);
    }
  }

  const proposals = proposeDirections({
    product,
    audience,
    industry,
    tones,
    languages,
    excludePaletteIds,
    excludeFontIds
  });

  if (asJson) {
    console.log(JSON.stringify(proposals, null, 2));
    return;
  }

  console.log(`3 distinct design directions for ${product} (${audience}):\n`);
  for (const p of proposals) {
    console.log(`Direction ${p.option}: ${p.title}`);
    console.log(`  Reason:  ${p.oneLineReason}`);
    console.log(`  Layout:  ${p.layoutArchetype}`);
    console.log(
      `  Tokens:  palette=${p.palette.id} | font=${p.font.id} (${p.font.licenses.join(', ')}) | button=${p.button.id} | icon=${p.icon.id} | scale=${p.scale.id}`
    );
    console.log('');
  }
}

try {
  main();
} catch (error) {
  handleCliError(error);
}
