import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const AUDIT_BIN = resolve(process.cwd(), 'skills', 'ample-audit', 'scripts', 'run-audit.mjs');
const SYSTEM_BIN = resolve(process.cwd(), 'skills', 'ample-system', 'scripts', 'generate-system.mjs');
const DIRECTION_BIN = resolve(process.cwd(), 'skills', 'ample-direction', 'scripts', 'propose-directions.mjs');
const REFINE_BIN = resolve(process.cwd(), 'skills', 'ample-refine', 'scripts', 'verify-refine.mjs');

function runBin(bin: string, args: string[]) {
  return spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' });
}

describe('CLI input validation, unknown flags, --help, and clean errors (Item 9)', () => {
  it('rejects invalid --industry and --tone on ample-system without writing files', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'ample-bad-opt-'));
    try {
      const res = runBin(SYSTEM_BIN, ['--industry', 'banana', '--tone', 'nope', '--out', outDir]);
      expect(res.status).not.toBe(0);
      expect(res.stderr).toMatch(/invalid --industry/i);
      expect(res.stderr).not.toContain('at ');
      expect(existsSync(join(outDir, 'tokens.css'))).toBe(false);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('rejects invalid --fail-on value like "hgih" on ample-audit instead of exiting 0', () => {
    const res = runBin(AUDIT_BIN, ['examples/saas/before', '--fail-on', 'hgih']);
    expect(res.status).not.toBe(0);
    expect(res.stderr).toMatch(/invalid --fail-on/i);
  });

  it('prints a short clean error (no stack trace) for a missing audit target', () => {
    const res = runBin(AUDIT_BIN, ['definitely-does-not-exist-path']);
    expect(res.status).not.toBe(0);
    expect(res.stderr).toMatch(/not found|does not exist/i);
    expect(res.stderr).not.toMatch(/at statSync|node:fs:/);
  });

  it('rejects unknown flags across all 4 CLIs', () => {
    for (const bin of [AUDIT_BIN, SYSTEM_BIN, DIRECTION_BIN, REFINE_BIN]) {
      const res = runBin(bin, ['--definitely-unknown-flag']);
      expect(res.status, `Expected non-zero for unknown flag on ${bin}`).not.toBe(0);
      expect(res.stderr).toMatch(/unknown option/i);
    }
  });

  it('supports --help on all 4 CLIs with exit code 0', () => {
    for (const bin of [AUDIT_BIN, SYSTEM_BIN, DIRECTION_BIN, REFINE_BIN]) {
      const res = runBin(bin, ['--help']);
      expect(res.status, res.stderr).toBe(0);
      expect(res.stdout).toMatch(/usage:/i);
    }
  });

  it('writes tokens despite contrast failure only when --force is passed', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'ample-force-ok-'));
    try {
      const res = runBin(SYSTEM_BIN, [
        '--industry',
        'saas',
        '--brand-primary',
        'oklch(0.85 0.15 95)',
        '--out',
        outDir,
        '--force'
      ]);
      expect(res.status).not.toBe(0);
      expect(existsSync(join(outDir, 'tokens.css'))).toBe(true);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
