#!/usr/bin/env node
import { loadPalettes } from '../system/catalogs.js';
import { checkPaletteContrast } from '../system/contrast.js';

function main(): void {
  const palettes = loadPalettes();
  let totalPairs = 0;
  let failedPalettes = 0;

  for (const palette of palettes) {
    const report = checkPaletteContrast(palette);
    totalPairs += report.light.length + report.dark.length;

    if (!report.pass) {
      failedPalettes++;
      console.error(`[FAIL] Palette "${palette.id}" (${palette.name}):`);
      for (const { mode, check } of report.failures) {
        console.error(
          `  - [${mode}] ${check.pair}: ${check.ratio}:1 < ${check.required}:1 (${check.fg} on ${check.bg})`
        );
      }
    }
  }

  if (failedPalettes > 0) {
    console.error(
      `\nContrast check failed: ${failedPalettes}/${palettes.length} palettes have WCAG 2.2 AA violations.`
    );
    process.exit(1);
  }

  console.log(
    `[OK] Verified ${palettes.length} palettes (${totalPairs} light & dark color pairs) — 100% pass WCAG 2.2 AA.`
  );
}

main();
