---
name: ample-refine
description: Apply developer-approved ample-audit fixes in small, surgical diffs without changing application behavior, routing, form controls, or semantic content structure. Use after ample-audit once the developer selects which findings to address.
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Requires Node.js >= 20 to run the offline refinement safety verifier and audit scanner.
metadata:
  author: ample-skills
  version: "1.0.0"
---

# ample-refine

Apply approved visual and accessibility fixes from `ample-audit` in small, disciplined diffs while preserving every piece of application behavior and content structure.

## Core Principles

1. **Approved fixes only.** Never touch patterns the developer chose to keep or marked with `ample-ignore`.
2. **Small, focused diffs.** Group edits by rule or component (tokens first, then surface/layout fixes, then copy/icon replacements) so each diff is effortless to review or revert.
3. **Zero behavioral regressions.** Never drop links (`href`), form actions, input `name` attributes, event handlers (`onClick`, `onSubmit`), interactive IDs, or landmark structure (`<header>`, `<nav>`, `<main>`, `<footer>`, `<h1>`).
4. **Accessibility and performance outrank style.** Verify WCAG 2.2 AA contrast and `prefers-reduced-motion` support after every visual update.

## Workflow

### Step 1: Confirm Scope & Design Tokens

Confirm the exact list of approved `ample-audit` findings. If the project does not yet have semantic tokens (`--color-*`, `--font-*`, `--radius-*`), generate or import them via `ample-system` first so refinements replace ad-hoc styles with coherent tokens rather than new magic numbers.

### Step 2: Apply Fixes in Small Incremental Diffs

Apply approved changes in a clean sequence (see [references/safe-refactor-patterns.md](references/safe-refactor-patterns.md)):

1. **Tokens & reduced motion**: Introduce OKLCH semantic variables (`tokens.css`) and `@media (prefers-reduced-motion: reduce)` guards.
2. **Surfaces & color**: Replace unprompted purple-blue gradients, gradient headline text, excessive glassmorphism, and uniform large radii with semantic surfaces and stepped concentric radii.
3. **Layout rhythm**: Break centered-everything stacks and identical 3-card rows into intentional asymmetric grids or editorial rails while preserving every heading, link, and control inside them.
4. **Icons & honest copy**: Swap UI emojis for inline SVGs from the single chosen icon set (`aria-hidden="true"` when paired with text); replace buzzword hero copy and fabricated stats/testimonials with factual product specifics (or explicit `[TODO]` placeholders if waiting on stakeholder copy).

### Step 3: Verify Behavior & Audit Delta Offline

Re-run the bundled verifier relative to this skill directory (no `pnpm install` required) when comparing before/after directories or snapshots:

```bash
node scripts/verify-refine.mjs --before <before-dir> --after <after-dir>
```

You can also run `ample-audit`'s bundled `scripts/run-audit.mjs <target-directory>` directly on the refined target to confirm findings decreased with zero new rule regressions.

Confirm:
- Audit finding count decreased and zero new rule regressions were introduced.
- All links (`href`), form `action`s, input `name`s, interactive `id`s, button counts, event handlers, landmarks, and `<h1>` structure remain intact.
- All color pairs pass WCAG 2.2 AA contrast.

### Step 4: Report Summary

Report a concise diff summary listing:
- Each approved finding resolved (with file & line)
- Any deferred items or `ample-ignore` exceptions left untouched
- Verification results (audit count before → after, behavioral parity status, WCAG 2.2 AA contrast status).

## Verification Limitations

`scripts/verify-refine.mjs` performs static markup parsing per file (comparing links including JSX `href={...}`, form actions, input names, element IDs, event handler counts, button/control counts, landmarks, and `<h1>` count). It **cannot** statically verify:

- Runtime JavaScript logic inside event handler implementations or hooks
- Dynamically rendered routes, conditional UI states, or elements injected at runtime
- CSS rules that visually hide interactive controls (`display: none`, `pointer-events: none`, z-index overlap)
- Visual layout fidelity across viewports

Always run the project's own unit/E2E tests and visually inspect refined pages in a browser after running `verify-refine.mjs`.
