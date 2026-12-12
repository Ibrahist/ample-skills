import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('README completeness and honesty (Item 13)', () => {
  const readme = () => readFileSync(resolve(process.cwd(), 'README.md'), 'utf8');

  it('includes Table of Contents, Update, Removal, Troubleshooting, FAQ, and Known Limitations sections', () => {
    const text = readme();
    expect(text).toMatch(/## Table of Contents/i);
    expect(text).toMatch(/### Updating/i);
    expect(text).toMatch(/### Removing|### Uninstalling/i);
    expect(text).toMatch(/## Quick Start: New Project/i);
    expect(text).toMatch(/## Quick Start: Existing Project/i);
    expect(text).toMatch(/## Applying, Rejecting, Ignoring, and Undoing Fixes/i);
    expect(text).toMatch(/## Command Reference/i);
    expect(text).toMatch(/## Troubleshooting/i);
    expect(text).toMatch(/## FAQ/i);
    expect(text).toMatch(/## Known Limitations/i);
  });

  it('documents every key CLI option including --brand-primary, --font-loading, --force, --fail-on, and --help', () => {
    const text = readme();
    for (const flag of [
      '--product',
      '--audience',
      '--industry',
      '--tone',
      '--languages',
      '--exclude-palettes',
      '--exclude-fonts',
      '--brand-primary',
      '--brand-heading-font',
      '--brand-body-font',
      '--format',
      '--font-loading',
      '--out',
      '--force',
      '--fail-on',
      '--before',
      '--after',
      '--json',
      '--help'
    ]) {
      expect(text, `README.md missing CLI option ${flag}`).toContain(flag);
    }
  });

  it('only claims actually tested agent environments and does not list untested agents as verified', () => {
    const text = readme();
    expect(text).toMatch(/## Tested Agents/i);
    expect(text).not.toMatch(/-\s+\*\*Claude Code\*\*:/);
    expect(text).not.toMatch(/-\s+\*\*Codex\s*\/\s*Cursor/);
    // Must not list non-agents (Node CLI or skills-ref) as "Tested Agents"
    const testedSection = text.split(/## Tested Agents/i)[1]?.split(/\n## /)[0] ?? '';
    expect(testedSection).not.toMatch(/-\s+\*\*Standalone Node\.js/);
    expect(testedSection).not.toMatch(/-\s+\*\*Agent Skills `skills-ref/);
  });

  it('keeps README sample output, non-Latin troubleshooting, and CJK script docs accurate (Item 8)', () => {
    const text = readme();
    // Sample output for English+German fintech must not propose a Hebrew font
    expect(text).not.toContain('secular-plex-hebrew');
    // Must not claim CJK means Japanese only
    expect(text).not.toContain('CJK (Japanese)');
    expect(text).toContain('Simplified Chinese');
    expect(text).toContain('Traditional Chinese');
    expect(text).toContain('Korean');
    // Troubleshooting must cover non-Latin font subsets & CJK Fontsource packages
    const troubleSection = text.split(/## Troubleshooting/i)[1]?.split(/\n## /)[0] ?? '';
    expect(troubleSection).toMatch(/non-Latin|unicode-range|CJK/i);
  });
});
