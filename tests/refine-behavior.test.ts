import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { verifyRefinement } from '../src/refine/index.js';

function withBeforeAfter(
  beforeFiles: Record<string, string>,
  afterFiles: Record<string, string>,
  fn: (beforeDir: string, afterDir: string) => void
) {
  const root = mkdtempSync(join(tmpdir(), 'ample-refine-beh-'));
  const bDir = join(root, 'before');
  const aDir = join(root, 'after');
  mkdirSync(bDir, { recursive: true });
  mkdirSync(aDir, { recursive: true });
  try {
    for (const [name, content] of Object.entries(beforeFiles)) {
      writeFileSync(join(bDir, name), content, 'utf8');
    }
    for (const [name, content] of Object.entries(afterFiles)) {
      writeFileSync(join(aDir, name), content, 'utf8');
    }
    fn(bDir, aDir);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe('ample-refine behavior & structure parity checks (Item 10)', () => {
  it('fails when a <button> is removed', () => {
    withBeforeAfter(
      {
        'index.html':
          '<main><h1>Unlock the power of apps</h1><button type="button">Save</button><button type="button">Cancel</button></main>'
      },
      {
        'index.html':
          '<main><h1>Accounting software</h1><button type="button">Save</button></main>'
      },
      (b, a) => {
        const report = verifyRefinement(b, a);
        expect(report.behaviorPreserved).toBe(false);
        expect(report.pass).toBe(false);
      }
    );
  });

  it('fails when an element id attribute is removed', () => {
    withBeforeAfter(
      {
        'index.html':
          '<main><section id="pricing"><h1>Unlock the power of apps</h1></section></main>'
      },
      {
        'index.html':
          '<main><section><h1>Accounting software</h1></section></main>'
      },
      (b, a) => {
        const report = verifyRefinement(b, a);
        expect(report.behaviorPreserved).toBe(false);
        expect(report.pass).toBe(false);
      }
    );
  });

  it('captures JSX expression props like href={url} and fails if removed', () => {
    withBeforeAfter(
      {
        'Hero.tsx':
          'export function Hero({ url }: { url: string }) { return <main><h1>Unlock the power of apps</h1><a href={url}>Go</a></main>; }'
      },
      {
        'Hero.tsx':
          'export function Hero() { return <main><h1>Accounting software</h1><span>Go</span></main>; }'
      },
      (b, a) => {
        const report = verifyRefinement(b, a);
        expect(report.behaviorPreserved).toBe(false);
        expect(report.pass).toBe(false);
      }
    );
  });

  it('fails when ONE of several onClick handlers is removed', () => {
    withBeforeAfter(
      {
        'Panel.tsx':
          'export function Panel({ a, b }: any) { return <main><h1>Unlock the power of apps</h1><button onClick={a}>A</button><button onClick={b}>B</button></main>; }'
      },
      {
        'Panel.tsx':
          'export function Panel({ a }: any) { return <main><h1>Accounting software</h1><button onClick={a}>A</button><button>B</button></main>; }'
      },
      (b, a) => {
        const report = verifyRefinement(b, a);
        expect(report.behaviorPreserved).toBe(false);
        expect(report.pass).toBe(false);
      }
    );
  });

  it('compares element counts per file (catches dropping a button in file A even if file B adds one)', () => {
    withBeforeAfter(
      {
        'a.html': '<main><h1>Unlock the power of apps</h1><button>One</button></main>',
        'b.html': '<main><button>Two</button></main>'
      },
      {
        'a.html': '<main><h1>Accounting software</h1></main>',
        'b.html': '<main><button>Two</button><button>Three</button></main>'
      },
      (b, a) => {
        const report = verifyRefinement(b, a);
        expect(report.behaviorPreserved).toBe(false);
        expect(report.pass).toBe(false);
      }
    );
  });
});
