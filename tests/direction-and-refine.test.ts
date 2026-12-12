import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateAllSkills } from '../src/cli/validate-skills.js';
import { proposeDirections } from '../src/direction/index.js';
import { verifyRefinement } from '../src/refine/index.js';

describe('ample-direction proposer', () => {
  it('proposes 3 clearly distinct directions with unique palettes, fonts, buttons, and scales', () => {
    const proposals = proposeDirections({
      product: 'Meridian Ledger',
      audience: 'European finance controllers',
      industry: 'fintech',
      tones: ['precise', 'authoritative'],
      languages: ['en', 'de']
    });

    expect(proposals).toHaveLength(3);
    expect(proposals.map((p) => p.option)).toEqual(['A', 'B', 'C']);

    const paletteIds = new Set(proposals.map((p) => p.palette.id));
    const fontIds = new Set(proposals.map((p) => p.font.id));
    const buttonIds = new Set(proposals.map((p) => p.button.id));
    const scaleIds = new Set(proposals.map((p) => p.scale.id));

    expect(paletteIds.size).toBe(3);
    expect(fontIds.size).toBe(3);
    expect(buttonIds.size).toBe(3);
    expect(scaleIds.size).toBe(3);

    for (const p of proposals) {
      expect(p.oneLineReason).toContain('[Suggestion]');
      expect(p.oneLineReason).toContain('Meridian Ledger');
      expect(p.oneLineReason).toContain('European finance controllers');
      expect(p.font.licenses.length).toBeGreaterThan(0);
    }
  });

  it('respects excludePaletteIds and excludeFontIds to prevent repeating defaults', () => {
    const first = proposeDirections({
      product: 'Studio Alpha',
      audience: 'architects',
      industry: 'architecture',
      tones: ['minimal']
    });
    const second = proposeDirections({
      product: 'Studio Beta',
      audience: 'architects',
      industry: 'architecture',
      tones: ['minimal'],
      excludePaletteIds: first.map((p) => p.palette.id),
      excludeFontIds: first.map((p) => p.font.id)
    });

    const firstPalettes = new Set(first.map((p) => p.palette.id));
    for (const p of second) {
      expect(firstPalettes.has(p.palette.id)).toBe(false);
    }
  });
});

describe('ample-refine safety verifier', () => {
  it('passes when audit issues decrease and behavior/structure are preserved', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ample-refine-ok-'));
    try {
      const before = join(dir, 'before.html');
      const after = join(dir, 'after.html');

      writeFileSync(
        before,
        `<header><nav><a href="/pricing">Pricing</a></nav></header>
<main>
  <section class="bg-gradient-to-r from-purple-600 to-blue-600">
    <h1>Unlock the power of your finances</h1>
    <form action="/signup"><input name="email" type="email" /><button type="submit">🚀 Join</button></form>
  </section>
</main>
<footer><a href="/privacy">Privacy</a></footer>`,
        'utf8'
      );

      writeFileSync(
        after,
        `<header><nav><a href="/pricing">Pricing</a></nav></header>
<main>
  <section class="hero-panel">
    <h1>Multi-currency treasury accounting for finance teams</h1>
    <form action="/signup"><input name="email" type="email" /><button type="submit">Join</button></form>
  </section>
</main>
<footer><a href="/privacy">Privacy</a></footer>`,
        'utf8'
      );

      const report = verifyRefinement(before, after);
      expect(report.auditBeforeCount).toBeGreaterThan(0);
      expect(report.auditAfterCount).toBe(0);
      expect(report.behaviorPreserved).toBe(true);
      expect(report.pass).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('fails when refinement accidentally removes a link or form field', () => {
    const dir = mkdtempSync(join(tmpdir(), 'ample-refine-fail-'));
    try {
      const before = join(dir, 'before.html');
      const after = join(dir, 'after.html');

      writeFileSync(
        before,
        `<main><h1>Unlock the power of apps</h1><a href="/docs">Docs</a><form action="/book"><input name="date" /></form></main>`,
        'utf8'
      );
      writeFileSync(
        after,
        `<main><h1>Fast local booking software</h1><form action="/book"></form></main>`,
        'utf8'
      );

      const report = verifyRefinement(before, after);
      expect(report.behaviorPreserved).toBe(false);
      expect(report.missingHrefs).toContain('/docs');
      expect(report.missingInputNames).toContain('date');
      expect(report.pass).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('All 4 Agent Skills specification validation', () => {
  it('validates ample-audit, ample-direction, ample-refine, and ample-system', () => {
    const { skillsChecked, issues } = validateAllSkills(resolve(process.cwd(), 'skills'));
    expect(skillsChecked).toEqual([
      'ample-audit',
      'ample-direction',
      'ample-refine',
      'ample-system'
    ]);
    expect(issues).toEqual([]);
  });
});
