#!/usr/bin/env node
import type { IndustryTag, ToneTag } from '../schemas/common.js';
import { proposeDirections } from '../direction/propose.js';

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
    const next = args[i + 1];
    if (arg === '--product' && next) {
      product = next;
      i++;
    } else if (arg === '--audience' && next) {
      audience = next;
      i++;
    } else if (arg === '--industry' && next) {
      industry = next as IndustryTag;
      i++;
    } else if (arg === '--tone' && next) {
      tones = next.split(',').map((t) => t.trim()) as ToneTag[];
      i++;
    } else if (arg === '--languages' && next) {
      languages = next.split(',').map((l) => l.trim());
      i++;
    } else if (arg === '--exclude-palettes' && next) {
      excludePaletteIds = next.split(',').map((s) => s.trim());
      i++;
    } else if (arg === '--exclude-fonts' && next) {
      excludeFontIds = next.split(',').map((s) => s.trim());
      i++;
    } else if (arg === '--json') {
      asJson = true;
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

main();
