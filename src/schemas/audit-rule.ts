import { z } from 'zod';
import { SlugIdSchema } from './common.js';

export const SeveritySchema = z.enum(['high', 'medium', 'low']);
export type Severity = z.infer<typeof SeveritySchema>;

export const AuditRuleSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(3),
  category: z.enum([
    'color',
    'typography',
    'layout',
    'iconography',
    'surface',
    'copy',
    'trust',
    'accessibility'
  ]),
  severity: SeveritySchema,
  summary: z.string().min(10),
  whyItMatters: z.string().min(15),
  fixGuidance: z.string().min(15),
  briefException: z.string().min(10),
  fileExtensions: z.array(z.string().startsWith('.')).min(1),
  examples: z.object({
    bad: z.string().min(5),
    good: z.string().min(5)
  })
});

export type AuditRule = z.infer<typeof AuditRuleSchema>;

export const AuditRuleCatalogSchema = z
  .array(AuditRuleSchema)
  .min(10, 'Audit catalog must define at least 10 rules')
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    'Audit rule IDs must be unique'
  );
