import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';

describe('CI workflow and packageManager configuration (Item 1)', () => {
  it('declares packageManager in package.json so pnpm/action-setup never fails', () => {
    const pkg = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')
    ) as Record<string, unknown>;
    expect(pkg['packageManager']).toBe('pnpm@10.28.0');
  });

  it('uses Node 24 compatible GitHub Actions versions in .github/workflows/ci.yml', () => {
    const raw = readFileSync(
      resolve(process.cwd(), '.github', 'workflows', 'ci.yml'),
      'utf8'
    );
    const workflow = parseYaml(raw) as {
      jobs: Record<string, { steps: Array<{ uses?: string }> }>;
    };

    const usesList = Object.values(workflow.jobs)
      .flatMap((job) => job.steps)
      .map((step) => step.uses)
      .filter((u): u is string => typeof u === 'string');

    expect(usesList).not.toContain('actions/checkout@v4');
    expect(usesList).not.toContain('actions/setup-node@v4');
    expect(usesList).not.toContain('actions/setup-python@v5');
    expect(usesList).not.toContain('pnpm/action-setup@v4');
    expect(usesList).not.toContain('astral-sh/setup-uv@v5');

    expect(usesList).toContain('actions/checkout@v6');
    expect(usesList).toContain('actions/setup-node@v6');
    expect(usesList).toContain('actions/setup-python@v6');
    expect(usesList).toContain('pnpm/action-setup@v6');
    expect(usesList).toContain('astral-sh/setup-uv@v7');
  });
});
