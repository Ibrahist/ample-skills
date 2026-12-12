import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { exportCssVariables, selectSystemBundle } from '../src/system/index.js';

describe('Font loading export and self-hosted fonts in examples (Item 6)', () => {
  it('emits self-hosted @font-face declarations by default with no external CDN URLs', () => {
    const bundle = selectSystemBundle({ industry: 'saas', tones: ['precise'] });
    const css = exportCssVariables(bundle);
    expect(css).toContain('@font-face');
    expect(css).toContain('font-display: swap;');
    expect(css).toContain('.woff2');
    expect(css).not.toContain('fonts.googleapis.com');
  });

  it('writes FONT_LICENSES.txt when outputting self-hosted tokens to a directory', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'ample-fonts-out-'));
    try {
      const res = spawnSync(
        process.execPath,
        [
          resolve(process.cwd(), 'skills', 'ample-system', 'scripts', 'generate-system.mjs'),
          '--industry',
          'saas',
          '--out',
          outDir
        ],
        { encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      expect(existsSync(join(outDir, 'fonts', 'FONT_LICENSES.txt'))).toBe(true);
      const lic = readFileSync(join(outDir, 'fonts', 'FONT_LICENSES.txt'), 'utf8');
      expect(lic).toContain('OFL-1.1');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('supports opt-in CDN loading via --font-loading cdn', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'ample-fonts-cdn-'));
    try {
      const res = spawnSync(
        process.execPath,
        [
          resolve(process.cwd(), 'skills', 'ample-system', 'scripts', 'generate-system.mjs'),
          '--industry',
          'saas',
          '--font-loading',
          'cdn',
          '--out',
          outDir
        ],
        { encoding: 'utf8' }
      );
      expect(res.status, res.stderr).toBe(0);
      const css = readFileSync(join(outDir, 'tokens.css'), 'utf8');
      expect(css).toContain('fonts.googleapis.com');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('loads real self-hosted woff2 fonts and license files in all 3 refined example sites', () => {
    for (const site of ['saas', 'restaurant', 'portfolio']) {
      const afterDir = resolve(process.cwd(), 'examples', site, 'after');
      const tokensCss = readFileSync(join(afterDir, 'tokens.css'), 'utf8');
      expect(tokensCss).toContain('@font-face');
      expect(existsSync(join(afterDir, 'fonts', 'FONT_LICENSES.txt'))).toBe(true);

      // Every local woff2 file referenced in tokens.css must exist on disk
      const matches = [...tokensCss.matchAll(/url\(["'](\.\/fonts\/[^"']+\.woff2)["']\)/g)];
      expect(matches.length).toBeGreaterThanOrEqual(2);
      for (const m of matches) {
        const fontFile = resolve(afterDir, m[1]!);
        expect(existsSync(fontFile), `Missing self-hosted font file: ${fontFile}`).toBe(true);
      }
    }
  });
});
