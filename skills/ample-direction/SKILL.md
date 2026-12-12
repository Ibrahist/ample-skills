---
name: ample-direction
description: Establish a deliberate visual design direction before writing any UI code. Ask at most 4 concise questions about product, audience, tone, existing brand assets, and framework, then propose 3 clearly different design directions with one-line rationales for the developer to choose from. Use at the start of any new front-end project, landing page, or redesign before generating components or styles.
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent. Requires Node.js >= 20 to run the optional offline direction proposer script.
metadata:
  author: ample-skills
  version: "1.0.0"
---

# ample-direction

Establish intentional art direction **before writing a single line of UI code**.

## Core Principles

1. **Ask at most 4 questions.** Read the workspace first (`package.json`, README, existing CSS, logo files) to infer framework and existing assets so you never ask redundant questions.
2. **A designer's choices always win.** If the developer already has a logo, primary brand color, typeface, or mockup, lock those in and fill only the missing gaps. Label every recommendation `[Suggestion]`.
3. **Propose 3 genuinely different directions.** Never offer three slight variations of the same palette and layout. Vary color temperature, typographic voice, layout structure, and corner/button character across Options A, B, and C.
4. **Tie every rationale to the product and audience.** Each option gets a crisp one-line reason explaining why it serves this specific product and its real users.

## Workflow

### Step 1: Inspect Workspace Context Silently

Before asking the developer anything, check `package.json`, existing stylesheets, and brand assets in the project so you already know the framework (React, Next.js, Vue, Svelte, Astro, plain HTML/CSS, Tailwind) and any existing design tokens.

### Step 2: Ask At Most 4 Questions

Ask only what is still unknown, bundled cleanly in a single message (maximum 4 questions total):

1. **Product & audience**: What are you building and who uses it day-to-day?
2. **Tone & languages**: What 2–3 words describe the right feel (e.g. calm, technical, warm, editorial, bold), and which languages must the site support?
3. **Existing brand assets**: Do you already have a logo, brand color, font, or rough mockup that must be preserved?
4. **Framework & styling**: *(Skip if already visible in `package.json`)* What framework and CSS approach (plain CSS, Tailwind, CSS Modules) are you using?

See [references/intake-questions.md](references/intake-questions.md) for gap-filling heuristics when a developer has partial designer assets.

### Step 3: Propose 3 Clearly Different Directions

Run the bundled offline proposer script relative to this skill directory (no `pnpm install` required) to pull 3 distinct, non-repeating candidates from `assets/data/palettes.json` and `assets/data/fonts.json`:

```bash
node scripts/propose-directions.mjs \
  --product "Meridian Ledger" \
  --audience "European finance controllers" \
  --industry fintech \
  --tone precise,authoritative \
  --languages en,de
```

Pass `--exclude-palettes` and `--exclude-fonts` if you have recently used specific IDs in other projects so you never fall back into a single default.

Present **Direction A**, **Direction B**, and **Direction C**:
- Each with a clear title, **one-line `[Suggestion]` reason** tied to the product and audience, and a concise summary of its palette temperature, font pairing + licenses, button style, single icon library, and layout rhythm.
- Explicitly note which existing brand assets are preserved unchanged across all 3 options.

### Step 4: Wait for Developer Selection, Then Hand Off to `ample-system`

Let the developer pick A, B, C, or mix elements (e.g. "Palette from B with typography from A"). Do **not** write UI markup until the direction is confirmed. Once chosen, invoke `ample-system` to generate the verified OKLCH CSS variables, Tailwind theme, and JSON tokens.
