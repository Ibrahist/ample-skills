import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));

/**
 * Resolves the repository root regardless of whether code runs from src/ or dist/.
 */
export function getRepoRoot(): string {
  let dir = currentDir;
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

export function getDataPath(filename: string): string {
  return resolve(getRepoRoot(), 'data', filename);
}

export function getSkillsRoot(): string {
  return resolve(getRepoRoot(), 'skills');
}
