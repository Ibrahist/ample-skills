import {
  IndustryTagSchema,
  ToneTagSchema,
  type IndustryTag,
  type ToneTag
} from '../schemas/common.js';

export class CliError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CliError';
  }
}

export function requireOptionValue(
  args: string[],
  index: number,
  flag: string
): string {
  const val = args[index + 1];
  if (val === undefined || val.startsWith('--')) {
    throw new CliError(`Option ${flag} requires a value. Run with --help for usage.`);
  }
  return val;
}

export function parseIndustry(value: string): IndustryTag {
  const parsed = IndustryTagSchema.safeParse(value.trim());
  if (!parsed.success) {
    throw new CliError(
      `Invalid --industry "${value}". Valid values: ${IndustryTagSchema.options.join(', ')}.`
    );
  }
  return parsed.data;
}

export function parseTones(raw: string): ToneTag[] {
  const parts = raw
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  if (parts.length === 0) {
    throw new CliError(
      `Option --tone requires at least one tone. Valid values: ${ToneTagSchema.options.join(', ')}.`
    );
  }
  const result: ToneTag[] = [];
  for (const part of parts) {
    const parsed = ToneTagSchema.safeParse(part);
    if (!parsed.success) {
      throw new CliError(
        `Invalid --tone "${part}". Valid values: ${ToneTagSchema.options.join(', ')}.`
      );
    }
    result.push(parsed.data);
  }
  return result;
}

export function handleCliError(error: unknown): never {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exit(1);
}
