import { describe, expect, it } from 'vitest';
import {
  AuditRuleSchema,
  OklchStringSchema,
  SlugIdSchema
} from '../src/schemas/index.js';

describe('Core Zod Schemas', () => {
  it('accepts valid OKLCH strings with decimal or percentage lightness and optional alpha', () => {
    expect(OklchStringSchema.safeParse('oklch(0.62 0.18 240)').success).toBe(true);
    expect(OklchStringSchema.safeParse('oklch(98.5% 0.01 90)').success).toBe(true);
    expect(OklchStringSchema.safeParse('oklch(0.45 0.14 25 / 0.8)').success).toBe(true);
  });

  it('rejects non-OKLCH color formats', () => {
    expect(OklchStringSchema.safeParse('#6366f1').success).toBe(false);
    expect(OklchStringSchema.safeParse('rgb(10, 20, 30)').success).toBe(false);
    expect(OklchStringSchema.safeParse('hsl(220, 80%, 50%)').success).toBe(false);
  });

  it('validates kebab-case slug identifiers', () => {
    expect(SlugIdSchema.safeParse('nordic-slate').success).toBe(true);
    expect(SlugIdSchema.safeParse('rule-10').success).toBe(true);
    expect(SlugIdSchema.safeParse('Invalid_Slug').success).toBe(false);
    expect(SlugIdSchema.safeParse('-leading-hyphen').success).toBe(false);
  });

  it('validates audit rule metadata shape', () => {
    const valid = AuditRuleSchema.safeParse({
      id: 'sample-rule',
      name: 'Sample Rule',
      category: 'color',
      severity: 'high',
      summary: 'A short summary describing the detected anti-pattern.',
      whyItMatters: 'Explains why this pattern harms visual clarity or distinctiveness.',
      fixGuidance: 'Concrete guidance describing how to fix the issue cleanly.',
      briefException: 'Allowed when the brand brief explicitly requests this motif.',
      fileExtensions: ['.html', '.tsx', '.css'],
      examples: {
        bad: 'bg-gradient-to-r from-purple-600 to-blue-600',
        good: 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
      }
    });
    expect(valid.success).toBe(true);
  });
});
