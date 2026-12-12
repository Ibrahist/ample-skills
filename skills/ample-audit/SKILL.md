---
name: ample-audit
description: Scan an existing front-end project for generic AI-generated UI anti-patterns and report findings with file, line, severity, rationale, and fixes. Use when reviewing an existing website, landing page, or component library for visual clichés, weak hierarchy, fabricated copy, or missing motion accessibility guards.
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Requires Node.js >= 20 to run the deterministic offline scanner script.
metadata:
  author: ample-skills
  version: "1.0.0"
---

# ample-audit

Audit an existing front-end codebase for recognizable "generic AI" design patterns and surface actionable, product-grounded fixes.

## Core Principles

1. **A designer's choices always win.** Never override brand guidelines, existing art direction, or intentional client requests. When a brief asks for a flagged motif, document the exception with an ignore comment instead of removing it.
2. **Deterministic scanning first, judgment second.** Run the offline scanner script to locate exact files and line numbers, then apply editorial judgment to tie each recommendation back to the product and its audience.
3. **Accessibility and performance outrank style.** Treat contrast, reduced-motion safeguards, semantic structure, and honest copy as higher priority than visual flourishes.
4. **Label every recommendation as a suggestion.** Distinguish verified scanner findings from `[Suggestion]` design proposals.

## Workflow

### Step 1: Check for Existing Brief or Brand Constraints

Before judging findings, read any available brand docs, `README`, `.ampleignore.json`, or design tokens in the project. Note which motifs are intentional brand assets so you do not recommend stripping away deliberate brand choices.

### Step 2: Run the Deterministic Offline Scanner

Run the bundled scanner script relative to this skill directory (no `pnpm install` required):

```bash
node scripts/run-audit.mjs <target-directory>
# Or for machine-readable output:
node scripts/run-audit.mjs <target-directory> --json
```

The scanner runs completely offline, sends zero telemetry, and evaluates the 10 core rules bundled in `assets/data/audit-rules.json`:

1. `unprompted-purple-blue-gradient` (high)
2. `gradient-headline-text` (high)
3. `identical-three-card-row` (medium)
4. `emoji-as-ui-icon` (medium)
5. `glassmorphism-everywhere` (medium)
6. `uniform-large-radius` (medium)
7. `centered-everything-layout` (medium)
8. `vague-hero-copy` (high)
9. `invented-testimonials-or-stats` (high)
10. `missing-reduced-motion-guard` (high)

See [references/rules-reference.md](references/rules-reference.md) for rule definitions, brief exceptions, and ignore comment syntax.

### Step 3: Present a Structured Report

Present findings grouped by severity (`high` → `medium` → `low`). For every finding include:

- **File & line**: Exact path and line number (`path/to/file.tsx:42`)
- **Rule & severity**: Rule ID and severity level
- **Why it matters**: Tied specifically to this product and audience (not generic boilerplate)
- **Suggested fix**: Concrete, minimal change labeled `[Suggestion]`
- **Brief check**: If a finding may be intentional per the brand brief, offer the exact `ample-ignore` comment instead of forcing removal

### Step 4: Respect Intentional Exceptions

When the developer confirms a flagged pattern is intentional per the brief, add one of the supported ignore directives rather than silencing the entire audit:

- Inline next-line ignore: `<!-- ample-ignore-next-line unprompted-purple-blue-gradient -->` or `/* ample-ignore-next-line uniform-large-radius */` or `{/* ample-ignore-next-line emoji-as-ui-icon */}`
- Same-line ignore: `// ample-ignore vague-hero-copy`
- File-level ignore: `/* ample-ignore-file glassmorphism-everywhere */`
- Project-level allowlist: `.ampleignore.json` with `{ "allowRules": [{ "ruleId": "...", "reason": "..." }] }`

### Step 5: Hand Off to `ample-refine`

Do **not** edit application files during `ample-audit` unless the developer explicitly asks you to proceed. Once the developer approves specific findings, hand off to `ample-refine` to apply those fixes in small, behavior-preserving diffs.
