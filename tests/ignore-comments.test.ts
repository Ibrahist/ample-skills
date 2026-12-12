import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanTarget } from '../src/audit/index.js';

describe('Ignore comment parsing edge cases (Item 7)', () => {
  it('ignores all rules in file when <!-- ample-ignore-file --> has no rule name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ample-ign-file-'));
    try {
      const file = join(dir, 'index.html');
      writeFileSync(
        file,
        `<!-- ample-ignore-file -->
<section class="bg-gradient-to-r from-purple-600 to-blue-600">
  <h1>🚀 Unlock the power of workflows</h1>
</section>`,
        'utf8'
      );
      const report = scanTarget(file);
      expect(report.findings).toEqual([]);
      expect(report.suppressedCount).toBeGreaterThanOrEqual(3);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ignores all rules on next line when <!-- ample-ignore-next-line --> has no rule name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ample-ign-next-'));
    try {
      const file = join(dir, 'index.html');
      writeFileSync(
        file,
        `<!-- ample-ignore-next-line -->
<h1>🚀 Unlock the power of workflows</h1>`,
        'utf8'
      );
      const report = scanTarget(file);
      expect(report.findings).toEqual([]);
      expect(report.suppressedCount).toBeGreaterThanOrEqual(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('ignores ALL listed rules in comma-space lists like "emoji-as-ui-icon, vague-hero-copy"', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ample-ign-multi-'));
    try {
      const file = join(dir, 'index.html');
      writeFileSync(
        file,
        `<!-- ample-ignore-next-line emoji-as-ui-icon, vague-hero-copy -->
<h1 class="bg-gradient-to-r from-purple-600 to-blue-600">🚀 Unlock the power of workflows</h1>`,
        'utf8'
      );
      const report = scanTarget(file);
      expect(report.findings.some((f) => f.ruleId === 'emoji-as-ui-icon')).toBe(false);
      expect(report.findings.some((f) => f.ruleId === 'vague-hero-copy')).toBe(false);
      // Unlisted rule on same line must still trigger
      expect(report.findings.some((f) => f.ruleId === 'unprompted-purple-blue-gradient')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
