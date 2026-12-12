import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = process.cwd();

describe('Relative path resolution against user working directory (Item 3)', () => {
  it('resolves relative input path against INIT_CWD when invoked via pnpm from another folder', () => {
    const userDir = mkdtempSync(join(tmpdir(), 'ample-rel-audit-'));
    try {
      mkdirSync(join(userDir, 'site'), { recursive: true });
      writeFileSync(
        join(userDir, 'site', 'index.html'),
        '<h1>Unlock the power of workflows</h1>',
        'utf8'
      );

      const res = spawnSync(
        process.execPath,
        [resolve(repoRoot, 'skills', 'ample-audit', 'scripts', 'run-audit.mjs'), 'site', '--json'],
        {
          cwd: repoRoot,
          env: { ...process.env, INIT_CWD: userDir },
          encoding: 'utf8'
        }
      );
      expect(res.status, res.stderr).toBe(0);
      const parsed = JSON.parse(res.stdout) as { filesScanned: number; summary: { total: number } };
      expect(parsed.filesScanned).toBe(1);
      expect(parsed.summary.total).toBeGreaterThanOrEqual(1);
    } finally {
      rmSync(userDir, { recursive: true, force: true });
    }
  });

  it('resolves relative --out path against INIT_CWD for ample-system', () => {
    const userDir = mkdtempSync(join(tmpdir(), 'ample-rel-system-'));
    try {
      const res = spawnSync(
        process.execPath,
        [
          resolve(repoRoot, 'skills', 'ample-system', 'scripts', 'generate-system.mjs'),
          '--industry',
          'saas',
          '--out',
          'tokens-dir'
        ],
        {
          cwd: repoRoot,
          env: { ...process.env, INIT_CWD: userDir },
          encoding: 'utf8'
        }
      );
      expect(res.status, res.stderr).toBe(0);
      expect(existsSync(join(userDir, 'tokens-dir', 'tokens.css'))).toBe(true);
    } finally {
      rmSync(userDir, { recursive: true, force: true });
    }
  });

  it('resolves relative --before and --after paths against INIT_CWD for ample-refine', () => {
    const userDir = mkdtempSync(join(tmpdir(), 'ample-rel-refine-'));
    try {
      mkdirSync(join(userDir, 'before'), { recursive: true });
      mkdirSync(join(userDir, 'after'), { recursive: true });
      writeFileSync(
        join(userDir, 'before', 'index.html'),
        '<main><h1>Unlock the power of tools</h1><a href="/a">A</a></main>',
        'utf8'
      );
      writeFileSync(
        join(userDir, 'after', 'index.html'),
        '<main><h1>Fast inventory tool</h1><a href="/a">A</a></main>',
        'utf8'
      );

      const res = spawnSync(
        process.execPath,
        [
          resolve(repoRoot, 'skills', 'ample-refine', 'scripts', 'verify-refine.mjs'),
          '--before',
          'before',
          '--after',
          'after',
          '--json'
        ],
        {
          cwd: repoRoot,
          env: { ...process.env, INIT_CWD: userDir },
          encoding: 'utf8'
        }
      );
      expect(res.status, res.stderr).toBe(0);
      const parsed = JSON.parse(res.stdout) as { pass: boolean };
      expect(parsed.pass).toBe(true);
    } finally {
      rmSync(userDir, { recursive: true, force: true });
    }
  });
});
