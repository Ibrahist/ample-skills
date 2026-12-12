import { z } from 'zod';
import { SlugIdSchema, ToneTagSchema } from './common.js';

export const ScalePresetSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(2),
  description: z.string().min(10),
  tones: z.array(ToneTagSchema).min(1),
  spacingBasePx: z.number().int().min(4).max(8),
  spacing: z.object({
    '1': z.string(),
    '2': z.string(),
    '3': z.string(),
    '4': z.string(),
    '6': z.string(),
    '8': z.string(),
    '12': z.string(),
    '16': z.string(),
    '24': z.string()
  }),
  radius: z.object({
    none: z.string(),
    sm: z.string(),
    md: z.string(),
    lg: z.string(),
    pill: z.string()
  }),
  shadow: z.object({
    none: z.string(),
    sm: z.string(),
    md: z.string(),
    lg: z.string()
  }),
  motion: z.object({
    durationFast: z.string(),
    durationNormal: z.string(),
    durationSlow: z.string(),
    easingStandard: z.string(),
    easingEmphasized: z.string(),
    reducedMotionRule: z.string().min(10)
  })
});

export type ScalePreset = z.infer<typeof ScalePresetSchema>;

export const ScaleCatalogSchema = z
  .array(ScalePresetSchema)
  .min(4)
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Scale preset IDs must be unique'
  );
