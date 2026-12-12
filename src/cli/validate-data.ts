#!/usr/bin/env node
import { loadAllCatalogs } from '../system/catalogs.js';

function main(): void {
  const catalogs = loadAllCatalogs();
  console.log(
    `[OK] Zod validation passed: ${catalogs.palettes.length} palettes, ${catalogs.fonts.length} font pairings, ${catalogs.buttons.length} button presets, ${catalogs.icons.length} icon sets, ${catalogs.scales.length} scale presets, ${catalogs.auditRules.length} audit rules.`
  );
}

main();
