import { z } from 'zod';

export const IndustryTagSchema = z.enum([
  'saas',
  'developer-tools',
  'fintech',
  'ecommerce',
  'restaurant',
  'hospitality',
  'portfolio',
  'agency',
  'editorial',
  'healthcare',
  'education',
  'climate',
  'hardware',
  'nonprofit',
  'architecture',
  'music',
  'legal',
  'craft',
  'media',
  'civic'
]);

export type IndustryTag = z.infer<typeof IndustryTagSchema>;

export const ToneTagSchema = z.enum([
  'precise',
  'warm',
  'editorial',
  'playful',
  'minimal',
  'brutalist',
  'luxurious',
  'technical',
  'organic',
  'bold',
  'calm',
  'utilitarian',
  'crafted',
  'authoritative',
  'friendly',
  'avant-garde'
]);

export type ToneTag = z.infer<typeof ToneTagSchema>;

export const ScriptTagSchema = z.enum([
  'latin',
  'latin-ext',
  'cyrillic',
  'greek',
  'vietnamese',
  'arabic',
  'hebrew',
  'devanagari',
  'japanese',
  'chinese-simplified',
  'chinese-traditional',
  'korean',
  'thai'
]);

export type ScriptTag = z.infer<typeof ScriptTagSchema>;

export const OpenFontLicenseSchema = z.enum([
  'OFL-1.1',
  'Apache-2.0',
  'MIT',
  'UFL-1.0'
]);

export type OpenFontLicense = z.infer<typeof OpenFontLicenseSchema>;

export const OKLCH_REGEX =
  /^oklch\(\s*(0(?:\.\d+)?|1(?:\.0+)?|\d{1,3}(?:\.\d+)?%)\s+(0(?:\.\d+)?)\s+(\d{1,3}(?:\.\d+)?)(?:\s*\/\s*(0(?:\.\d+)?|1(?:\.0+)?|\d{1,3}%))?\s*\)$/;

export const OklchStringSchema = z
  .string()
  .regex(OKLCH_REGEX, 'Must be a valid CSS oklch(L C H) or oklch(L C H / A) string');

export const SlugIdSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Must be lowercase kebab-case');
