import { z } from 'zod';
import {
  IndustryTagSchema,
  OpenFontLicenseSchema,
  ScriptTagSchema,
  SlugIdSchema,
  ToneTagSchema
} from './common.js';

export const FontSpecSchema = z.object({
  family: z.string().min(1),
  category: z.enum(['serif', 'sans-serif', 'display', 'monospace']),
  weights: z.array(z.number().int().min(100).max(900)).min(1),
  license: OpenFontLicenseSchema,
  licenseUrl: z.string().url(),
  sourceUrl: z.string().url(),
  fallbackStack: z.string().min(1),
  scripts: z.array(ScriptTagSchema).min(1),
  variable: z.boolean()
});

export type FontSpec = z.infer<typeof FontSpecSchema>;

export const TypeScaleSchema = z.object({
  ratio: z.number().min(1.05).max(1.618),
  basePx: z.number().int().min(14).max(20),
  steps: z.object({
    xs: z.string(),
    sm: z.string(),
    base: z.string(),
    lg: z.string(),
    xl: z.string(),
    '2xl': z.string(),
    '3xl': z.string(),
    '4xl': z.string()
  })
});

export const FontPairingSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(2),
  description: z.string().min(10),
  industries: z.array(IndustryTagSchema).min(1),
  tones: z.array(ToneTagSchema).min(1),
  heading: FontSpecSchema,
  body: FontSpecSchema,
  mono: FontSpecSchema.optional(),
  scale: TypeScaleSchema,
  lineHeights: z.object({
    tight: z.number().min(1.0).max(1.35),
    normal: z.number().min(1.35).max(1.75),
    relaxed: z.number().min(1.6).max(2.0)
  }),
  letterSpacing: z.object({
    heading: z.string(),
    body: z.string(),
    eyebrow: z.string()
  })
});

export type FontPairing = z.infer<typeof FontPairingSchema>;

export const FontCatalogSchema = z
  .array(FontPairingSchema)
  .min(30, 'Font catalog must provide at least 30 varied font pairings')
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Font pairing IDs must be unique'
  );
