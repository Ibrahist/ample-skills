#!/usr/bin/env node
/**
 * Offline wrapper script for running ample-audit from the skill directory.
 * Invokes the compiled CLI if present, or falls back to pnpm run audit.
 */
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const compiledCli = resolve(repoRoot, 'dist', 'cli', 'audit.js');
const args = process.argv.slice(2);

if (existsSync(compiledCli)) {
  const res = spawnSync(process.execPath, [compiledCli, ...args], {
    stdio: 'inherit'
  });
  process.exit(res.status ?? 1);
} else {
  const res = spawnSync('pnpm', ['--dir', repoRoot, 'run', 'audit', '--', ...args], {
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  process.exit(res.status ?? 1);
}
