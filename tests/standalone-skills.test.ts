import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const skillsRoot = resolve(process.cwd(), 'skills');

function createIsolatedWorkspace(skillName: string): {
  root: string;
  skillDir: string;
  projectDir: string;
  cleanup: () => void;
} {
  const root = mkdtempSync(join(tmpdir(), `ample-standalone-${skillName}-`));
  const skillDir = join(root, '.agents', 'skills', skillName);
  const projectDir = join(root, 'user-project');
  cpSync(join(skillsRoot, skillName), skillDir, { recursive: true });
  writeFileSync(
    join(root, 'placeholder.txt'),
    'isolated workspace without repo manifest\n',
    'utf8'
  );
  return {
    root,
    skillDir,
    projectDir,
    cleanup: () => rmSync(root, { recursive: true, force: true })
  };
}

describe('Standalone self-contained skills (Item 2)', () => {
  it('runs ample-audit standalone when copied into an empty project', () => {
    const env = createIsolatedWorkspace('ample-audit');
    try {
      const targetFile = join(env.root, 'index.html');
      writeFileSync(
        targetFile,
        '<h1 class="bg-gradient-to-r from-purple-600 to-blue-600">Unlock the power of apps</h1>',
        'utf8'
      );
      const res = spawnSync(
        process.execPath,
        [join(env.skillDir, 'scripts', 'run-audit.mjs'), targetFile, '--json'],
        { cwd: env.root, encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      const parsed = JSON.parse(res.stdout) as { summary: { total: number } };
      expect(parsed.summary.total).toBeGreaterThanOrEqual(2);
    } finally {
      env.cleanup();
    }
  });

  it('runs ample-system standalone when copied into an empty project', () => {
    const env = createIsolatedWorkspace('ample-system');
    try {
      const outDir = join(env.root, 'tokens-out');
      const res = spawnSync(
        process.execPath,
        [
          join(env.skillDir, 'scripts', 'generate-system.mjs'),
          '--industry',
          'saas',
          '--tone',
          'precise',
          '--format',
          'all',
          '--out',
          outDir
        ],
        { cwd: env.root, encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      expect(readFileSync(join(outDir, 'tokens.css'), 'utf8')).toContain('--color-primary:');
    } finally {
      env.cleanup();
    }
  });

  it('runs ample-direction standalone when copied into an empty project', () => {
    const env = createIsolatedWorkspace('ample-direction');
    try {
      const res = spawnSync(
        process.execPath,
        [
          join(env.skillDir, 'scripts', 'propose-directions.mjs'),
          '--product',
          'Ledger',
          '--audience',
          'accountants',
          '--industry',
          'fintech',
          '--tone',
          'precise',
          '--json'
        ],
        { cwd: env.root, encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      const parsed = JSON.parse(res.stdout) as unknown[];
      expect(parsed).toHaveLength(3);
    } finally {
      env.cleanup();
    }
  });

  it('runs ample-refine standalone when copied into an empty project', () => {
    const env = createIsolatedWorkspace('ample-refine');
    try {
      const before = join(env.root, 'before.html');
      const after = join(env.root, 'after.html');
      writeFileSync(
        before,
        '<main><h1>Unlock the power of widgets</h1><a href="/docs">Docs</a></main>',
        'utf8'
      );
      writeFileSync(
        after,
        '<main><h1>Precision widget inventory</h1><a href="/docs">Docs</a></main>',
        'utf8'
      );
      const res = spawnSync(
        process.execPath,
        [
          join(env.skillDir, 'scripts', 'verify-refine.mjs'),
          '--before',
          before,
          '--after',
          after,
          '--json'
        ],
        { cwd: env.root, encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      const parsed = JSON.parse(res.stdout) as { pass: boolean };
      expect(parsed.pass).toBe(true);
    } finally {
      env.cleanup();
    }
  });

  it('SKILL.md files invoke scripts via skill-relative paths rather than pnpm run or root data/', () => {
    for (const skill of ['ample-audit', 'ample-system', 'ample-direction', 'ample-refine']) {
      const content = readFileSync(join(skillsRoot, skill, 'SKILL.md'), 'utf8');
      expect(content).not.toMatch(/\bpnpm run\b/);
      expect(content).not.toMatch(/`data\//);
      expect(content).toMatch(/scripts\/[a-z-]+\.mjs/);
    }
  });
});
