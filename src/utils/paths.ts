import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function getCurrentDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

/**
 * Resolves the repository root regardless of whether code runs from src/ or dist/.
 */
export function getRepoRoot(): string {
  let dir = getCurrentDir();
  for (let i = 0; i < 6; i++) {
    if (existsSync(resolve(dir, 'package.json')) && existsSync(resolve(dir, 'data'))) {
      return dir;
    }
    if (existsSync(resolve(dir, 'package.json')) && existsSync(resolve(dir, 'src'))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

/**
 * Resolves a data catalog JSON file.
 * Checks bundled skill assets (`../assets/data/<filename>`) first so standalone copied skills
 * work without the repository, then falls back to `<repo>/data/<filename>`.
 */
export function getDataPath(filename: string): string {
  const bundledPath = resolve(getCurrentDir(), '..', 'assets', 'data', filename);
  if (existsSync(bundledPath)) {
    return bundledPath;
  }
  return resolve(getRepoRoot(), 'data', filename);
}

export function getSkillsRoot(): string {
  return resolve(getRepoRoot(), 'skills');
}

/**
 * Returns the caller's working directory. Respects INIT_CWD (set by pnpm/npm when invoked
 * with --dir or from a subdirectory) so relative CLI arguments always resolve against the
 * user's current directory rather than the repository root.
 */
export function getUserCwd(): string {
  const initCwd = process.env['INIT_CWD'];
  if (initCwd && initCwd.trim().length > 0) {
    return initCwd;
  }
  return process.cwd();
}

export function resolveUserPath(inputPath: string): string {
  return resolve(getUserCwd(), inputPath);
}
