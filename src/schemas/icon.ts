import { z } from 'zod';
import { IndustryTagSchema, SlugIdSchema, ToneTagSchema } from './common.js';

export const IconSetSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(2),
  license: z.enum(['MIT', 'ISC', 'Apache-2.0']),
  homepage: z.string().url(),
  npmPackage: z.string().min(1),
  defaultStrokeWidth: z.number().min(1).max(2.5),
  strokeWidths: z.array(z.number().min(1).max(2.5)).min(1),
  sizes: z.object({
    sm: z.number().int().min(12).max(18),
    md: z.number().int().min(18).max(22),
    lg: z.number().int().min(22).max(28),
    xl: z.number().int().min(28).max(40)
  }),
  style: z.enum(['outline', 'duotone', 'solid-and-outline', 'geometric']),
  tones: z.array(ToneTagSchema).min(1),
  industries: z.array(IndustryTagSchema).min(1),
  usageRules: z.array(z.string().min(5)).min(3)
});

export type IconSet = z.infer<typeof IconSetSchema>;

export const IconCatalogSchema = z
  .array(IconSetSchema)
  .min(5)
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Icon set IDs must be unique'
  );
