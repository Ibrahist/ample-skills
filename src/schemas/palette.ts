import { z } from 'zod';
import {
  IndustryTagSchema,
  OklchStringSchema,
  SlugIdSchema,
  ToneTagSchema
} from './common.js';

export const SemanticColorSetSchema = z.object({
  bg: OklchStringSchema,
  surface: OklchStringSchema,
  surfaceMuted: OklchStringSchema,
  border: OklchStringSchema,
  borderStrong: OklchStringSchema,
  text: OklchStringSchema,
  textMuted: OklchStringSchema,
  primary: OklchStringSchema,
  primaryHover: OklchStringSchema,
  primaryActive: OklchStringSchema,
  onPrimary: OklchStringSchema,
  secondary: OklchStringSchema,
  secondaryHover: OklchStringSchema,
  onSecondary: OklchStringSchema,
  accent: OklchStringSchema,
  onAccent: OklchStringSchema,
  danger: OklchStringSchema,
  dangerHover: OklchStringSchema,
  onDanger: OklchStringSchema,
  success: OklchStringSchema,
  onSuccess: OklchStringSchema,
  warning: OklchStringSchema,
  onWarning: OklchStringSchema,
  focusRing: OklchStringSchema
});

export type SemanticColorSet = z.infer<typeof SemanticColorSetSchema>;

export const PaletteSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(2),
  description: z.string().min(10),
  industries: z.array(IndustryTagSchema).min(1),
  tones: z.array(ToneTagSchema).min(1),
  temperature: z.enum(['warm', 'cool', 'neutral']),
  light: SemanticColorSetSchema,
  dark: SemanticColorSetSchema
});

export type Palette = z.infer<typeof PaletteSchema>;

export const PaletteCatalogSchema = z
  .array(PaletteSchema)
  .min(30, 'Palette catalog must provide at least 30 varied palettes')
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Palette IDs must be unique'
  );
