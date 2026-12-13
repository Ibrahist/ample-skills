 <div align="center">

  <br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/ample-skills-c-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/ample-skills-c-logo.svg" />
    <img alt="ample-skills" src="docs/assets/ample-skills-c-logo.svg" width="380" />
  </picture>

  <br />

### Build interfaces that feel intentionally designed

  **An open-source collection of [Agent Skills](https://agentskills.io/specification) for front-end developers who want websites that look deliberately designed — not AI-generated.**

  <br />

  ![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=white)
  ![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
  ![Agent Skills](https://img.shields.io/badge/Agent_Skills-Compatible-8A2BE2?style=flat-square)
  ![Offline](https://img.shields.io/badge/Execution-Offline-success?style=flat-square)

  <br />

  **Design direction · Design systems · UI auditing · Safe refinement**

  <br />

  🌐 **[Live Project Website & Web Guide →](https://ample-skills.netlify.app)**

  <br />

</div>

---

## ✨ Overview

`ample-skills` is an open-source collection of AI Agent Skills designed to help developers create polished, accessible, and visually distinctive websites.

It is built for developers working without a designer — or with only a partial brand kit, such as a logo, one brand color, or a rough mockup.

Every skill follows the open [Agent Skills specification](https://agentskills.io/specification) and is designed around a few core principles:

- 🎨 **Design intent first** — establish a visual direction before writing UI code.
- ♿ **Accessibility first** — prioritize accessibility and designer intent over decoration.
- 🔒 **Privacy focused** — zero telemetry and fully offline script execution.
- 📦 **Self-contained** — installed skills bundle their own scripts and data catalogs.
- ⚡ **No runtime dependency** — no `pnpm install` is required to use an installed skill.

---

## 📚 Table of Contents

- [✨ Overview](#-overview)
- [🧩 What's Included](#-whats-included)
- [🖼️ Before & After Examples](#️-before--after-examples)
- [🧪 Tested Agents](#-tested-agents)
- [📦 Installation, Updating & Removal](#-installation-updating--removal)
- [🚀 Quick Start: New Project](#-quick-start-new-project)
- [🔍 Quick Start: Existing Project](#-quick-start-existing-project)
- [🛠️ Managing Fixes](#️-managing-fixes)
- [⌨️ Command Reference](#️-command-reference)
- [🎯 Design Rules](#-design-rules-enforced-across-all-skills)
- [🔧 Troubleshooting](#-troubleshooting)
- [❓ FAQ](#-faq)
- [⚠️ Known Limitations](#️-known-limitations)
- [🗂️ Repository Structure](#️-repository-structure)
- [🤝 Contributing & Governance](#-contributing--governance)

---

## 🧩 What's Included

`ample-skills` consists of four complementary skills that work together to improve the design quality of your front-end projects.

| Skill | Purpose | Key Features |
| :--- | :--- | :--- |
| 🎨 [`ample-direction`](skills/ample-direction/SKILL.md) | Establish visual direction before writing UI code. | Asks at most 4 questions and proposes 3 distinct design directions with reasons tied to the product and audience. |
| 🎭 [`ample-system`](skills/ample-system/SKILL.md) | Turn a design direction into accessible design tokens. | 32 OKLCH palettes, 54 open-licensed font pairings, button presets, icon sets, and spacing, radius, shadow, and motion scales. |
| 🔍 [`ample-audit`](skills/ample-audit/SKILL.md) | Detect generic AI-generated design patterns in existing codebases. | 10 deterministic rules with file locations, line numbers, severity, rationale, suggested fixes, and `ample-ignore` support. |
| 🛠️ [`ample-refine`](skills/ample-refine/SKILL.md) | Safely apply approved audit fixes. | Small diffs with offline verification for links, JSX props, forms, IDs, buttons, event handlers, and landmarks. |

### How the Skills Work Together

```mermaid
flowchart TD
    A["🎨 ample-direction<br/>Choose a visual direction"] --> B["🎭 ample-system<br/>Generate design tokens"]
    B --> C["💻 Build your interface"]
    C --> D["🔍 ample-audit<br/>Find design issues"]
    D --> E["🛠️ ample-refine<br/>Apply approved fixes"]
    E --> F["✅ Verify the result"]
```

---

## 🖼️ Before & After Examples

The [`examples/`](examples/) directory contains three complete sample websites.

Each example starts with planted AI-generated design clichés in `before/` and is refined using distinct `ample-system` tokens and self-hosted open-licensed fonts in `after/`.

All three refined sites:

- Pass `ample-audit` with **0 findings**.
- Pass `ample-refine` behavioral parity verification.
- Pass **WCAG 2.2 AA** across light and dark modes.
- Have visually distinct design identities.

### 1. 💼 B2B Treasury SaaS — *Meridian Ledger*

**Design system**

- Palette: `nordic-ledger`
- Fonts: `IBM Plex Sans` + `IBM Plex Mono` (`OFL-1.1`)
- Buttons: `crisp-utilitarian`
- Icons: `Lucide` (`ISC`)

| Before — 26 findings | After — 0 findings |
|:---:|:---:|
| ![SaaS Before](docs/screenshots/saas-before.png) | ![SaaS After](docs/screenshots/saas-after.png) |

### 2. 🍝 Wood-Fired Roman Restaurant — *Osteria Sorella*

**Design system**

- Palette: `roman-terracotta`
- Fonts: `Fraunces` + `Plus Jakarta Sans` (`OFL-1.1`)
- Buttons: `editorial-hairline`
- Icons: `Phosphor` (`MIT`)

| Before — 20 findings | After — 0 findings |
|:---:|:---:|
| ![Restaurant Before](docs/screenshots/restaurant-before.png) | ![Restaurant After](docs/screenshots/restaurant-after.png) |

### 3. 🏗️ Industrial Hardware Portfolio — *Kaito Takahashi*

**Design system**

- Palette: `tokyo-vermilion`
- Fonts: `Space Grotesk` + `IBM Plex Sans` + `JetBrains Mono` (`OFL-1.1`)
- Buttons: `tactile-hardware`
- Icons: `Remix Icon` (`Apache-2.0`)

| Before — 20 findings | After — 0 findings |
|:---:|:---:|
| ![Portfolio Before](docs/screenshots/portfolio-before.png) | ![Portfolio After](docs/screenshots/portfolio-after.png) |

---

## 🧪 Tested Agents

`ample-skills` follows the vendor-neutral [Agent Skills specification](https://agentskills.io/specification).

No external coding agent runtime has been formally recorded in an end-to-end install-and-invoke matrix yet. Pull requests adding verified agent test runs (agent name, exact version, and test date) are welcome.

### Automated Verification

Non-agent verification currently runs automatically on every commit (last run: `2026-12-12`).

- Standalone bundled skill scripts execute in empty project directories on Node.js 26.14.0 (local) and Node.js 22 LTS (CI) through [`tests/standalone-skills.test.ts`](tests/standalone-skills.test.ts).
- Agent Skills specification schema checks run through `skills-ref validate` in [GitHub Actions CI](.github/workflows/ci.yml).
- Self-hosted non-Latin `@font-face` rendering is verified in headless Chrome across all 12 script groups: `ar`, `he`, `hi`, `th`, `ja`, `zh`, `zh-Hant`, `ko`, `ru`, `el`, `vi`, and `de`.

---

## 📦 Installation, Updating & Removal

### Requirements

| Requirement | Version |
| :--- | :--- |
| Node.js | >= 20 LTS |
| pnpm | `10.28.0` (development only) |

Each folder in `skills/ample-*` is completely self-contained, including its bundled ESM scripts and required JSON data assets.

**You do not need `pnpm install` to use an installed skill.**

### 1. Install into Your Project

Clone the repository:

```bash
git clone https://github.com/Ibrahist/ample-skills.git
```

Copy the skills into your project:

```bash
cp -R ample-skills/skills/ample-* /path/to/your-project/.agents/skills/
```

**Windows PowerShell**

```powershell
git clone https://github.com/Ibrahist/ample-skills.git

New-Item -ItemType Directory -Force -Path "\path\to\your-project\.agents\skills"

Copy-Item -Recurse -Force "ample-skills\skills\ample-*" "\path\to\your-project\.agents\skills\"
```

### 2. Install for Local Development

For development and contributing, install the dependencies and build the project:

```bash
git clone https://github.com/Ibrahist/ample-skills.git

cd ample-skills

pnpm install
pnpm run build
pnpm run verify
```

Requires **Node.js >= 20 LTS** and **pnpm** (`packageManager: pnpm@10.28.0`).

### 3. Update

Pull the latest changes and overwrite the copied skill folders:

```bash
cd ample-skills

git pull origin main

cp -R skills/ample-* /path/to/your-project/.agents/skills/
```

If you develop inside the repository, re-run:

```bash
pnpm install && pnpm run build
```

after pulling.

### 4. Remove

Delete the four `ample-*` skill folders from your project's skills directory:

```bash
rm -rf /path/to/your-project/.agents/skills/ample-direction \
       /path/to/your-project/.agents/skills/ample-system \
       /path/to/your-project/.agents/skills/ample-audit \
       /path/to/your-project/.agents/skills/ample-refine
```

Also remove `.ampleignore.json` if you created one.

> **Note:** Generated design tokens (`tokens.css`, `tailwind-theme.css`, `tokens.json`, and `fonts/`) are plain project files with zero runtime dependency on `ample-skills`. Your site continues working after uninstalling the skills.

---

## 🚀 Quick Start: New Project

Use `ample-direction` and `ample-system` to establish a visual identity before building your interface.

### Step 1 — 🎨 Propose 3 Distinct Design Directions

Run from your project root before writing any UI code:

```bash
node .agents/skills/ample-direction/scripts/propose-directions.mjs \
  --product "Meridian Ledger" \
  --audience "European finance controllers" \
  --industry fintech \
  --tone precise,authoritative \
  --languages en,de
```

**Sample output**

```text
3 distinct design directions for Meridian Ledger (European finance controllers):

Direction A: Nordic Ledger — Structured & Crisp
  Reason:  [Suggestion] Pairs Nordic Ledger (cool) with Archivo + Public Sans + JetBrains Mono to give Meridian Ledger a structured & crisp presence built for European finance controllers.
  Layout:  Asymmetric 12-column rail with tight data rhythm and hairline dividers
  Tokens:  palette=nordic-ledger | font=archivo-public (OFL-1.1) | button=crisp-utilitarian | icon=tabler | scale=compact-precision

Direction B: Mahogany Counsel — Editorial & Tactile
  Reason:  [Suggestion] Pairs Mahogany Counsel (warm) with Spectral + IBM Plex Sans to give Meridian Ledger a editorial & tactile presence built for European finance controllers.
  Layout:  Generous left-rail typography with warm editorial spacing and calm pacing
  Tokens:  palette=mahogany-counsel | font=spectral-plex (OFL-1.1) | button=editorial-hairline | icon=lucide | scale=editorial-airy

Direction C: Obsidian & Brass — Expressive & Distinct
  Reason:  [Suggestion] Pairs Obsidian & Brass (neutral) with Sora + Inter + Fira Code to give Meridian Ledger a expressive & distinct presence built for European finance controllers.
  Layout:  High-contrast graphic grid with bold scale shifts and decisive focal anchors
  Tokens:  palette=obsidian-brass | font=sora-inter-fira (OFL-1.1) | button=tactile-hardware | icon=remixicon | scale=architectural-sharp
```

### Step 2 — 🎭 Generate Design Tokens

Once you select a direction, generate your design system using `ample-system`.

You can also customize individual tokens or supply an existing brand color.

```bash
node .agents/skills/ample-system/scripts/generate-system.mjs \
  --palette nordic-ledger \
  --font plex-precision \
  --button crisp-utilitarian \
  --icon lucide \
  --scale compact-precision \
  --format all \
  --out ./design-tokens
```

**Sample output**

```text
[OK] Wrote ample-system tokens (all) to /path/to/your-project/design-tokens using palette=nordic-ledger, font=plex-precision, button=crisp-utilitarian, icon=lucide, scale=compact-precision.
```

### Generated Files

The command creates:

| File | Description |
| :--- | :--- |
| `design-tokens/tokens.css` | OKLCH light and dark tokens, self-hosted `@font-face` rules, 4-variant 6-state buttons, and reduced-motion guard. |
| `design-tokens/tailwind-theme.css` | Tailwind CSS v4 `@theme` bridge. |
| `design-tokens/tokens.json` | W3C Design Tokens JSON with contrast and license metadata. |
| `design-tokens/fonts/FONT_LICENSES.txt` | Exact open licenses and Fontsource package commands for self-hosting `.woff2` files. |

---

## 🔍 Quick Start: Existing Project

Use `ample-audit` to identify design issues in your existing front end, then use `ample-refine` to verify approved improvements.

### Step 1 — 🔍 Audit Your Existing Front End

Run:

```bash
node .agents/skills/ample-audit/scripts/run-audit.mjs ./src
```

**Sample output**

Run against `examples/saas/before`:

```text
ample-audit report for /path/to/ample-skills/examples/saas/before
Scanned 2 file(s) | 26 finding(s) (15 high, 11 medium, 0 low) | 0 suppressed

[MEDIUM] index.html:10 (centered-everything-layout)
  Code: <header class="site-header text-center"> (9 centered blocks with no left reading rail)
  Why:  Centering every section destroys a clean left reading rail, slows scanning of multi-line prose, and makes pages feel like stacked slide decks rather than purposeful web interfaces.
  Fix:  Establish a crisp left-aligned grid rail for section headings, body copy, and interactive forms. Reserve centered alignment for a single narrow editorial callout or compact confirmation state.

[MEDIUM] index.html:12 (emoji-as-ui-icon)
  Code: <a class="brand" href="#top">✨ Meridian</a>
  Why:  System emojis render inconsistently across operating systems, clash with deliberate color palettes, lack consistent stroke weight, and announce awkwardly to screen readers unless carefully hidden.
  Fix:  Replace UI emojis with a single cohesive open-source icon set (such as Lucide, Phosphor, or Tabler) at a consistent size and stroke width, with aria-hidden="true" when paired with visible text.
```

### Step 2 — 🛠️ Refine Approved Fixes & Verify Parity

Apply approved fixes in small diffs, then verify that findings have decreased and interactive behavior and structure remain intact:

```bash
node .agents/skills/ample-refine/scripts/verify-refine.mjs \
  --before ./examples/saas/before \
  --after ./examples/saas/after
```

**Sample output**

```text
ample-refine verification:
  Audit findings: 26 -> 0 (IMPROVED)
  Behavior & structure preserved: PASS
```

---

## 🛠️ Managing Fixes

`ample-audit` identifies issues; it does not automatically modify your files. You remain in control of which recommendations are applied.

- **Applying fixes:** Review the `ample-audit` report and tell your agent which specific rule IDs or files to fix. Apply fixes in small commits (tokens first, then surfaces/layout, then icons/copy) and run `verify-refine.mjs` plus your own tests after each step.
- **Rejecting fixes:** Any recommendation you disagree with can simply be left unapproved.
- **Ignoring intentional patterns:** When your brand brief explicitly requests a flagged motif, suppress only that rule with an inline or project-level directive.

### Ignore Directives

**Next line — single rule**

```html
<!-- ample-ignore-next-line unprompted-purple-blue-gradient -->
```

**Next line — multiple rules**

```html
<!-- ample-ignore-next-line emoji-as-ui-icon, vague-hero-copy -->
```

**Next line — all rules**

```html
<!-- ample-ignore-next-line -->
```

**Whole file — specific rule or all rules**

```css
/* ample-ignore-file glassmorphism-everywhere */
```

```html
<!-- ample-ignore-file -->
```

**Project allowlist — `.ampleignore.json` in the scanned root**

```json
{
  "allowRules": [
    {
      "ruleId": "unprompted-purple-blue-gradient",
      "reason": "Client brand guide mandates a violet-to-cobalt campaign hero."
    }
  ]
}
```

### Undoing Fixes

Because `ample-refine` works in small, focused diffs, you can inspect changes with:

```bash
git diff
```

Revert a single file:

```bash
git restore <file>
```

Or revert a refinement commit:

```bash
git revert <commit-sha>
```

---

## ⌨️ Command Reference

All scripts resolve relative paths against your current working directory, including when invoked via `pnpm --dir`.

All commands support `-h` / `--help`. Unknown flags and invalid enum values exit non-zero with a short message.

### `propose-directions.mjs`

Alias: `pnpm run direction --`

| Option | Description | Default |
| :--- | :--- | :--- |
| `--product <name>` | Product or site name. | `this product` |
| `--audience <desc>` | Primary audience description. | `its primary users` |
| `--industry <tag>` | Validated industry tag: `saas`, `developer-tools`, `fintech`, `ecommerce`, `restaurant`, `hospitality`, `portfolio`, `agency`, `editorial`, `healthcare`, `education`, `climate`, `hardware`, `nonprofit`, `architecture`, `music`, `legal`, `craft`, `media`, `civic`. | `saas` |
| `--tone <t1,t2>` | Comma-separated validated tone tags: `precise`, `warm`, `editorial`, `playful`, `minimal`, `brutalist`, `luxurious`, `technical`, `organic`, `bold`, `calm`, `utilitarian`, `crafted`, `authoritative`, `friendly`, `avant-garde`. | `precise` |
| `--languages <l1,l2>` | Comma-separated ISO-639-1 / BCP-47 codes: `en`, `es`, `fr`, `de`, `it`, `pt`, `nl`, `sv`, `pl`, `cs`, `tr`, `sw`, `vi`, `ru`, `uk`, `bg`, `sr`, `el`, `ar`, `fa`, `he`, `hi`, `mr`, `ne`, `ja`, `zh`, `zh-hans`, `zh-cn`, `zh-sg`, `zh-hant`, `zh-tw`, `zh-hk`, `zh-mo`, `ko`, `th`. | `en` |
| `--exclude-palettes <id1,id2>` | Palette IDs to exclude so defaults aren't repeated. | None |
| `--exclude-fonts <id1,id2>` | Font pairing IDs to exclude. | None |
| `--json` | Emit machine-readable JSON. | Off |
| `-h, --help` | Print usage and exit 0. | — |

### `generate-system.mjs`

Alias: `pnpm run system --`

| Option | Description | Default |
| :--- | :--- | :--- |
| `--industry <tag>` | Target industry tag. | None |
| `--tone <t1,t2>` | Comma-separated tone tags (repeatable). | None |
| `--languages <l1,l2>` | Comma-separated ISO-639-1 language codes for font script filtering. | `en` |
| `--palette <id>` | Explicit palette ID from `palettes.json`. | Auto-scored |
| `--font <id>` | Explicit font pairing ID from `fonts.json`. | Auto-scored |
| `--button <id>` | Explicit button preset ID: `crisp-utilitarian`, `editorial-hairline`, `warm-pill`, `tactile-hardware`. | Auto-scored |
| `--icon <id>` | Explicit icon set ID: `lucide`, `phosphor`, `tabler`, `heroicons`, `remixicon`, `iconoir`. | Auto-scored |
| `--scale <id>` | Explicit scale preset ID: `compact-precision`, `editorial-airy`, `architectural-sharp`, `soft-concentric`. | Auto-scored |
| `--exclude-palettes <id1,id2>` | Palette IDs to skip. | None |
| `--exclude-fonts <id1,id2>` | Font pairing IDs to skip. | None |
| `--brand-primary <color>` | Designer primary color (`oklch(L C H)` or `#RGB` / `#RRGGBB`); derives `primaryHover`, `primaryActive`, `onPrimary`, and `focusRing` for light and dark without mutating the brand color. | None |
| `--brand-heading-font <family>` | Designer-supplied heading font (marked `unknown, supplied by designer`; no loading code emitted). | None |
| `--brand-body-font <family>` | Designer-supplied body font (marked `unknown, supplied by designer`; no loading code emitted). | None |
| `--format <fmt>` | `css`, `tailwind`, `json`, or `all`. | `css` |
| `--font-loading <mode>` | `self-hosted` (`@font-face` + `fonts/FONT_LICENSES.txt`), `cdn` (opt-in Google Fonts `@import`), or `none`. | `self-hosted` |
| `--out <dir>` | Write generated files into `<dir>` instead of stdout. | Stdout |
| `--force` | Write files even when a custom brand color fails WCAG 2.2 AA contrast. | Off |
| `-h, --help` | Print usage and exit 0. | — |

### `check-contrast.mjs`

Alias: `pnpm run check:contrast`

Audits all 32 catalog palettes across both light and dark modes (1,408 color pairs) against WCAG 2.2 AA:

- Text: `>= 4.5:1`
- UI controls and focus rings: `>= 3.0:1`

Exits non-zero if any pair fails.

### `run-audit.mjs`

Alias: `pnpm run audit --`

| Argument / Option | Description | Default |
| :--- | :--- | :--- |
| `[target]` | File or directory to scan. | `.` |
| `--json` | Emit machine-readable JSON report. | Off |
| `--fail-on <severity>` | Exit non-zero if findings meet threshold: `high`, `medium`, or `low`. | Never fail on findings |
| `-h, --help` | Print usage and exit 0. | — |

### `verify-refine.mjs`

Alias: `pnpm run refine --`

| Option | Description | Default |
| :--- | :--- | :--- |
| `--before <path>` | Original file or directory (required). | — |
| `--after <path>` | Refined file or directory (required). | — |
| `--json` | Emit machine-readable JSON report. | Off |
| `-h, --help` | Print usage and exit 0. | — |

---

## 🎯 Design Rules Enforced Across All Skills

The skills follow five core design principles:

1. **A designer's choices always win.** Existing brand colors, fonts, logos, and mockups stay intact. Skills fill only the gaps and label every proposal `[Suggestion]`.

2. **Every recommendation ties back to product and audience.** No generic advice disconnected from real users.

3. **Never replace one default with another.** Catalogs ship with 32 OKLCH palettes and 54 open-licensed font pairings tagged by industry, tone, and Unicode scripts, with seeded non-alphabetical tie-breaking and exclusion flags to prevent repeating favorites.

4. **Intentional exceptions are supported.** Use `ample-ignore-next-line`, `ample-ignore-file`, or `.ampleignore.json` whenever the brief explicitly calls for a flagged motif.

5. **Accessibility and performance outrank style.** Every catalog palette passes WCAG 2.2 AA across 44 light/dark pairs, every scale includes a `prefers-reduced-motion` guard, and self-hosted fonts are the default.

---

## 🔧 Troubleshooting

| Issue | Explanation / Solution |
| :--- | :--- |
| `--brand-primary` failed with a WCAG 2.2 AA contrast violation and wrote no files. | Your exact brand color was not altered. Read the suggested accessible companion shade (`oklch(...)` / `#xxxxxx`) printed in the error, use it for light or dark interactive controls, or re-run with `--force` if you intend to use the brand color only as a decorative accent. |
| `Unknown language code(s)` error. | Use ISO-639-1 codes supported by the font catalog (listed in the error message). If your site uses a script not yet covered by `data/fonts.json`, supply your own verified typeface via `--brand-heading-font` / `--brand-body-font` or open a catalog PR. |
| Self-hosted `.woff2` fonts aren't showing up in the browser. | `generate-system.mjs` emits per-subset `@font-face` rules with exact `unicode-range` values (`-arabic-`, `-hebrew-`, `-devanagari-`, `-thai-`, `-cyrillic-`, `-greek-`, `-vietnamese-`, `-latin-ext-`, `-japanese-`, `-chinese-simplified-`, `-chinese-traditional-`, `-korean-`). It lists every expected `.woff2` file and Fontsource package in `fonts/FONT_LICENSES.txt` without downloading binaries during generation. Install the listed `@fontsource` / `@fontsource-variable` packages and copy the listed subset files from `node_modules/<pkg>/files/` into `./fonts/`. |
| CJK fonts with a bundler. | For CJK sites (`ja`, `zh`, `zh-Hant`, `ko`) using Vite, Next.js, or Webpack, you can alternatively import `@fontsource/<slug>` directly to take advantage of Fontsource's ~120 Unicode-range sliced chunks for smaller incremental downloads. |
| Mistyped `ample-ignore` rule ID warning. | If `ample-audit` prints `[WARN] ... Unknown ignore rule ID "..."`, nothing was suppressed for that token. Fix the kebab-case rule ID (e.g. `vague-hero-copy`, not `vague_hero_copy`) or leave the directive blank (`<!-- ample-ignore-next-line -->`) only if you intentionally want to suppress all rules on that line. |
| `pnpm run check:bundles` fails in CI. | You edited `src/` or `data/` without updating the bundled self-contained skills. Run `pnpm run bundle:skills` and commit the updated files in `skills/ample-*/`. |

---

## ❓ FAQ

### Does `ample-skills` send telemetry or make network requests?

No. Every script runs 100% offline. Even font loading defaults to self-hosted `@font-face` rather than external CDNs (`--font-loading cdn` is opt-in).

### Do users of my project need `ample-skills` installed at runtime?

No. Generated tokens (`tokens.css`, `tailwind-theme.css`, and `tokens.json`) are standalone static assets.

### Why use OKLCH instead of HEX or HSL?

OKLCH has perceptually uniform lightness, making light/dark derivation and predictable contrast pairing far more reliable than HSL. `tokens.json` also includes sRGB hex fallbacks.

### Can I use `ample-audit` as a CI gate?

Yes. Run:

```bash
node .agents/skills/ample-audit/scripts/run-audit.mjs ./src --fail-on high
```

---

## ⚠️ Known Limitations

### `ample-audit` — Static Analysis

Rule detection operates on static source files:

`.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`, `.css`, `.scss`, `.mdx`

The following may not be detected:

- Dynamically constructed Tailwind class names (e.g. `from-${color}-600`).
- Runtime CSS-in-JS styles.
- Cards abstracted behind custom wrapper components without grid classes.

### `ample-refine` — Static Parity Verification

`verify-refine.mjs` checks per-file interactive element counts:

`<a>`, `<button>`, `<form>`, `<input>`, `<select>`, `<textarea>`, `<h1>`

It also checks:

- Links, including JSX `href={...}`.
- Form actions and input names.
- IDs and behavioral attributes (`type`, `required`, `disabled`, `method`, `for` / `htmlFor`, `target`).
- Event handler names and values (`onClick={save}`).
- Page landmarks.

It cannot verify JavaScript runtime logic inside handler implementations, CSS visibility regressions, or responsive visual layout.

**Always run your own unit/E2E tests and inspect pages in a browser.**

### Font Script Coverage

The 54 curated pairings cover:

- Latin and Latin-Ext
- Cyrillic
- Greek
- Vietnamese
- Arabic
- Hebrew
- Devanagari
- Japanese (`ja`)
- Simplified Chinese (`zh`, `zh-Hans`, `zh-CN`)
- Traditional Chinese (`zh-Hant`, `zh-TW`, `zh-HK`)
- Korean (`ko`)
- Thai (`th`)

There are at least 3 distinct pairings per script.

Scripts outside that set (such as Ethiopic/Amharic or Bengali) are rejected with an explicit error and require designer-supplied fonts (`--brand-heading-font` / `--brand-body-font`) until catalog pairings are contributed.

### Mixed-Script Combinations

Requesting a combination of unrelated scripts that no single font pairing covers (e.g. `--languages ar,ja,th`) intentionally fails with an error rather than recommending an incompatible font.

Use language-specific `:lang(...)` font stacks for such sites.

---

## 🗂️ Repository Structure

```text
ample-skills/
├── skills/
│   ├── ample-direction/   # Self-contained skill (SKILL.md + bundled script + data assets)
│   ├── ample-system/      # Self-contained skill (SKILL.md + bundled scripts + data assets)
│   ├── ample-audit/       # Self-contained skill (SKILL.md + bundled script + data assets)
│   └── ample-refine/      # Self-contained skill (SKILL.md + bundled script + data assets)
├── data/                  # Source Zod-validated JSON catalogs (32 palettes, 54 fonts, buttons, icons, scales, 10 rules)
├── src/                   # TypeScript schemas, contrast engine, scanner, markup parser, exporters, CLIs
├── tests/                 # Vitest suites, rule fixtures, standalone skill tests, and E2E sample verification
├── examples/              # SaaS, restaurant, and portfolio before/after sites with self-hosted fonts
└── docs/                  # Logo assets and rendered before/after PNG screenshots
```

---

## 🤝 Contributing & Governance

Contributions are welcome! You can help improve the project by submitting new palettes, font pairings, audit rules, or verified agent test runs.

| Resource | Description |
| :--- | :--- |
| 📖 [Contributing Guide](CONTRIBUTING.md) | How to submit a palette, font pairing, or audit rule. |
| 🧭 [Code of Conduct](CODE_OF_CONDUCT.md) | Community standards and expectations. |
| 🔐 [Security Policy](SECURITY.md) | Security reporting information. |
| 📝 [Changelog](CHANGELOG.md) | Project changes and updates. |
| 📄 [Third-Party License Notes](THIRD_PARTY_LICENSES.md) | Third-party license information. |
| ⚖️ [MIT License](LICENSE) | Project license. |

---

<div align="center">

  **Made for developers who care about design.**

  Build with intention. Design with purpose. Ship better interfaces.

  <br />

  ⭐ If you find `ample-skills` useful, consider giving the project a star!

</div>
