---
name: ample-system
description: Turn a chosen design direction into accessible, production-ready design tokens (OKLCH light/dark palettes passing WCAG 2.2 AA, openly licensed font pairings with language coverage checks, 4-variant 6-state button specs, a single icon set rule, and spacing/radius/shadow/motion scales) exported as CSS variables, Tailwind theme, and JSON. Use after ample-direction or whenever establishing or upgrading a project's design tokens.
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Requires Node.js >= 20 to run deterministic offline token generation and WCAG 2.2 AA contrast verification.
metadata:
  author: ample-skills
  version: "1.0.0"
---

# ample-system

Translate a chosen design direction into a complete, accessible, offline-verified token system tailored to the product and audience.

## Core Principles

1. **A designer's choices always win.** If the developer already has a brand color, font, logo, or icon library, preserve those exact choices and fill only the missing gaps. Label every generated addition as `[Suggestion]`.
2. **Never replace one default with another.** Draw from the 32+ tagged palettes (`assets/data/palettes.json`) and 32+ open-licensed font pairings (`assets/data/fonts.json`). Pass `--exclude-palettes` / `--exclude-fonts` for recently used IDs so projects do not repeat the same look.
3. **Accessibility and performance outrank style.** Every light and dark text/control pair must pass WCAG 2.2 AA (`>= 4.5:1` normal text, `>= 3.0:1` non-text UI controls and focus rings). Every motion scale must respect `prefers-reduced-motion`.
4. **Open licenses and real script coverage.** Recommend only free, openly licensed fonts (OFL-1.1, Apache-2.0, MIT) and state every license explicitly. Verify that chosen fonts cover every language/script the site serves.

## Workflow

### Step 1: Collect Inputs & Designer Assets

Gather from the `ample-direction` decision (or ask briefly if invoked standalone):
- **Industry & tone tags** tied to the product and audience
- **Target languages** (e.g., `en`, `fr`, `ar`, `ja`, `ru`, `hi`, `th`) for font script verification
- **Existing designer assets** (brand primary color, custom fonts, existing icon set)
- **Desired output formats** (CSS variables by default; optional Tailwind `@theme` and JSON)

### Step 2: Generate Tokens Offline

Run the bundled generator relative to this skill directory (no `pnpm install` required) to produce tokens and automatically verify WCAG 2.2 AA contrast:

```bash
node scripts/generate-system.mjs \
  --industry saas \
  --tone precise,minimal \
  --languages en,de \
  --format all \
  --out ./design-tokens
```

Preserve existing designer choices with override flags:

```bash
node scripts/generate-system.mjs \
  --industry restaurant \
  --tone warm,editorial \
  --brand-primary "oklch(0.47 0.14 36)" \
  --brand-heading-font "Fraunces" \
  --format css
```

### Step 3: Verify Contrast & Script Coverage

Run the bundled contrast verifier to audit every catalog palette:

```bash
node scripts/check-contrast.mjs
```

Confirm that:
- Every light and dark semantic pair passes WCAG 2.2 AA (see [references/accessibility-and-licensing.md](references/accessibility-and-licensing.md)).
- Both heading and body fonts cover every script required by the site's languages.
- Exactly **one** open-source icon set (e.g. Lucide, Phosphor, Tabler, Heroicons, Remix Icon, or Iconoir) is assigned to the project with explicit size and stroke-width rules.

### Step 4: Present the Token Spec Clearly

Deliver the generated files (`tokens.css`, optional `tailwind-theme.css`, optional `tokens.json`) alongside a brief summary table stating:
- Palette ID, OKLCH light/dark summary, and WCAG 2.2 AA verification status
- Heading, body, and optional mono fonts with **exact licenses**, weights, fallbacks, and verified script coverage
- Button preset covering **primary, secondary, tertiary, and destructive** variants across **default, hover, focus-visible, active, disabled, and loading** states with height, padding, and radius
- Single recommended icon library with license, npm package, stroke width, and sizes
- Spacing, radius, shadow, and motion scales including the `prefers-reduced-motion` safeguard

See [references/token-architecture.md](references/token-architecture.md) for full CSS custom property naming and Tailwind/JSON export conventions.
