import { readFileSync } from 'node:fs';
import {
  AuditRuleCatalogSchema,
  ButtonCatalogSchema,
  FontCatalogSchema,
  IconCatalogSchema,
  PaletteCatalogSchema,
  ScaleCatalogSchema,
  type AuditRule,
  type ButtonPreset,
  type FontPairing,
  type IconSet,
  type Palette,
  type ScalePreset
} from '../schemas/index.js';
import { getDataPath } from '../utils/paths.js';

function readJson(filename: string): unknown {
  return JSON.parse(readFileSync(getDataPath(filename), 'utf8'));
}

export function loadPalettes(): Palette[] {
  return PaletteCatalogSchema.parse(readJson('palettes.json'));
}

export function loadFonts(): FontPairing[] {
  return FontCatalogSchema.parse(readJson('fonts.json'));
}

export function loadButtons(): ButtonPreset[] {
  return ButtonCatalogSchema.parse(readJson('buttons.json'));
}

export function loadIcons(): IconSet[] {
  return IconCatalogSchema.parse(readJson('icons.json'));
}

export function loadScales(): ScalePreset[] {
  return ScaleCatalogSchema.parse(readJson('scales.json'));
}

export function loadAllCatalogs(): {
  palettes: Palette[];
  fonts: FontPairing[];
  buttons: ButtonPreset[];
  icons: IconSet[];
  scales: ScalePreset[];
  auditRules: AuditRule[];
} {
  return {
    palettes: loadPalettes(),
    fonts: loadFonts(),
    buttons: loadButtons(),
    icons: loadIcons(),
    scales: loadScales(),
    auditRules: AuditRuleCatalogSchema.parse(readJson('audit-rules.json'))
  };
}
