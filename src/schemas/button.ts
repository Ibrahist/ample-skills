import { z } from 'zod';
import { SlugIdSchema, ToneTagSchema } from './common.js';

export const ButtonSizeSpecSchema = z.object({
  height: z.string().min(2),
  paddingX: z.string().min(2),
  paddingY: z.string().min(2),
  fontSize: z.string().min(2),
  gap: z.string().min(2),
  iconSize: z.string().min(2)
});

export const ButtonStateSpecSchema = z.object({
  background: z.string().min(1),
  color: z.string().min(1),
  border: z.string().min(1),
  shadow: z.string().min(1),
  outline: z.string().optional(),
  opacity: z.string().optional(),
  cursor: z.string().optional()
});

export const ButtonVariantSpecSchema = z.object({
  default: ButtonStateSpecSchema,
  hover: ButtonStateSpecSchema,
  focusVisible: ButtonStateSpecSchema,
  active: ButtonStateSpecSchema,
  disabled: ButtonStateSpecSchema,
  loading: ButtonStateSpecSchema
});

export const ButtonPresetSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(2),
  description: z.string().min(10),
  tones: z.array(ToneTagSchema).min(1),
  radius: z.string().min(1),
  fontWeight: z.number().int().min(400).max(800),
  letterSpacing: z.string().min(1),
  transition: z.string().min(1),
  sizes: z.object({
    sm: ButtonSizeSpecSchema,
    md: ButtonSizeSpecSchema,
    lg: ButtonSizeSpecSchema
  }),
  variants: z.object({
    primary: ButtonVariantSpecSchema,
    secondary: ButtonVariantSpecSchema,
    tertiary: ButtonVariantSpecSchema,
    destructive: ButtonVariantSpecSchema
  })
});

export type ButtonPreset = z.infer<typeof ButtonPresetSchema>;

export const ButtonCatalogSchema = z
  .array(ButtonPresetSchema)
  .min(4)
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Button preset IDs must be unique'
  );
