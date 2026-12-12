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

let cachedPalettes: Palette[] | null = null;
let cachedFonts: FontPairing[] | null = null;
let cachedButtons: ButtonPreset[] | null = null;
let cachedIcons: IconSet[] | null = null;
let cachedScales: ScalePreset[] | null = null;
let cachedAuditRules: AuditRule[] | null = null;

export function loadPalettes(): Palette[] {
  if (!cachedPalettes) cachedPalettes = PaletteCatalogSchema.parse(readJson('palettes.json'));
  return cachedPalettes;
}

export function loadFonts(): FontPairing[] {
  if (!cachedFonts) cachedFonts = FontCatalogSchema.parse(readJson('fonts.json'));
  return cachedFonts;
}

export function loadButtons(): ButtonPreset[] {
  if (!cachedButtons) cachedButtons = ButtonCatalogSchema.parse(readJson('buttons.json'));
  return cachedButtons;
}

export function loadIcons(): IconSet[] {
  if (!cachedIcons) cachedIcons = IconCatalogSchema.parse(readJson('icons.json'));
  return cachedIcons;
}

export function loadScales(): ScalePreset[] {
  if (!cachedScales) cachedScales = ScaleCatalogSchema.parse(readJson('scales.json'));
  return cachedScales;
}

export function loadAllCatalogs(): {
  palettes: Palette[];
  fonts: FontPairing[];
  buttons: ButtonPreset[];
  icons: IconSet[];
  scales: ScalePreset[];
  auditRules: AuditRule[];
} {
  if (!cachedAuditRules) {
    cachedAuditRules = AuditRuleCatalogSchema.parse(readJson('audit-rules.json'));
  }
  return {
    palettes: loadPalettes(),
    fonts: loadFonts(),
    buttons: loadButtons(),
    icons: loadIcons(),
    scales: loadScales(),
    auditRules: cachedAuditRules
  };
}
