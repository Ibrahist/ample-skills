import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Repository URL metadata (Item 12)', () => {
  const files = [
    'package.json',
    'README.md',
    '.github/ISSUE_TEMPLATE/config.yml'
  ];

  for (const file of files) {
    it(`${file} points to github.com/Ibrahist/ample-skills and never github.com/ample-skills/ample-skills`, () => {
      const content = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(content).not.toContain('github.com/ample-skills/ample-skills');
      expect(content).toContain('github.com/Ibrahist/ample-skills');
    });
  }
});
