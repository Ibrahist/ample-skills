<div align="center">
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/ample-skills-c-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/ample-skills-c-logo.svg" />
    <img alt="ample-skills" src="docs/assets/ample-skills-c-logo.svg" width="380" />
  </picture>
  <br /><br />
  <p>
    An open-source collection of <a href="https://agentskills.io/specification">Agent Skills</a> that helps front-end developers build websites that look <strong>deliberately designed, not AI-generated</strong>.
  </p>
</div>

<br />

Built for developers working without a designer—or with only a partial brand kit (a logo, one brand color, or a rough mockup). Every skill follows the open [Agent Skills specification](https://agentskills.io/specification), bundles its own offline scripts and data catalogs so no `pnpm install` is needed to use an installed skill, sends zero telemetry, and puts accessibility and designer intent ahead of style.

---

## Table of Contents

- [What's Included](#whats-included)
- [Before & After Examples](#before--after-examples)
- [Tested Agents](#tested-agents)
- [Installation, Updating, and Removal](#installation-updating-and-removal)
- [Quick Start: New Project](#quick-start-new-project)
- [Quick Start: Existing Project](#quick-start-existing-project)
- [Applying, Rejecting, Ignoring, and Undoing Fixes](#applying-rejecting-ignoring-and-undoing-fixes)
- [Command Reference](#command-reference)
- [Design Rules Enforced Across All Skills](#design-rules-enforced-across-all-skills)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Known Limitations](#known-limitations)
- [Repository Structure](#repository-structure)
- [Contributing & Governance](#contributing--governance)

## What's Included

| Skill | Purpose | Key Guarantees |
| --- | --- | --- |
| [`ample-direction`](skills/ample-direction/SKILL.md) | Set visual direction **before any UI code** | Asks at most 4 questions; proposes 3 clearly different directions with one-line reasons tied to product & audience |
| [`ample-system`](skills/ample-system/SKILL.md) | Turn a direction into accessible design tokens | 32 OKLCH light/dark palettes (100% WCAG 2.2 AA), 51 open-licensed font pairings with script checks, 4-variant 6-state buttons, 1 icon set per project, spacing/radius/shadow/motion scales, self-hosted per-subset `@font-face` + licenses by default (opt-in CDN) |
| [`ample-audit`](skills/ample-audit/SKILL.md) | Scan existing codebases for generic AI clichés | 10 deterministic rules with exact file, line, severity, rationale, fix, and `ample-ignore` comment support |
| [`ample-refine`](skills/ample-refine/SKILL.md) | Apply approved audit fixes safely | Small diffs verified offline per file for links, JSX props, forms, IDs, buttons, event handlers, and landmarks |

## Before & After Examples

Three complete sample sites live in [`examples/`](examples/)—each starting with planted AI-generated clichés (`before/`) and refined with distinct `ample-system` tokens and self-hosted open-licensed fonts (`after/`). All three refined sites pass `ample-audit` with **0 findings**, pass `ample-refine` behavioral parity, pass **WCAG 2.2 AA** across light and dark modes, and look unmistakably distinct from one another.

### 1. B2B Treasury SaaS — *Meridian Ledger*
Palette: `nordic-ledger` · Fonts: `IBM Plex Sans` + `IBM Plex Mono` (`OFL-1.1`) · Buttons: `crisp-utilitarian` · Icons: `Lucide` (`ISC`)

| Before (`ample-audit`: 26 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![SaaS Before](docs/screenshots/saas-before.png) | ![SaaS After](docs/screenshots/saas-after.png) |

### 2. Wood-Fired Roman Restaurant — *Osteria Sorella*
Palette: `roman-terracotta` · Fonts: `Fraunces` + `Plus Jakarta Sans` (`OFL-1.1`) · Buttons: `editorial-hairline` · Icons: `Phosphor` (`MIT`)

| Before (`ample-audit`: 20 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![Restaurant Before](docs/screenshots/restaurant-before.png) | ![Restaurant After](docs/screenshots/restaurant-after.png) |

### 3. Industrial Hardware Portfolio — *Kaito Takahashi*
Palette: `tokyo-vermilion` · Fonts: `Space Grotesk` + `IBM Plex Sans` + `JetBrains Mono` (`OFL-1.1`) · Buttons: `tactile-hardware` · Icons: `Remix Icon` (`Apache-2.0`)

| Before (`ample-audit`: 20 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![Portfolio Before](docs/screenshots/portfolio-before.png) | ![Portfolio After](docs/screenshots/portfolio-after.png) |

## Tested Agents

`ample-skills` follows the vendor-neutral [Agent Skills specification](https://agentskills.io/specification).

No external coding agent runtime has been formally recorded in an end-to-end install-and-invoke matrix yet. Pull requests adding verified agent test runs (agent name, exact version, and test date) are welcome.

Non-agent verification currently automated on every commit (last run 2026-12-12):
- Standalone bundled skill scripts executed in empty project directories on Node.js 26.14.0 (local) and Node.js 22 LTS (CI) via [`tests/standalone-skills.test.ts`](tests/standalone-skills.test.ts)
- Agent Skills specification schema checks via `skills-ref validate` in [GitHub Actions CI](.github/workflows/ci.yml)
- Self-hosted non-Latin `@font-face` rendering verified in headless Chrome across all 12 script groups (`ar`, `he`, `hi`, `th`, `ja`, `zh`, `zh-Hant`, `ko`, `ru`, `el`, `vi`, `de`)

## Installation, Updating, and Removal

### Installing into Your Project (No `pnpm install` Needed)

Each folder in `skills/ample-*` is completely self-contained (bundled ESM script + required JSON data assets). Only **Node.js >= 20 LTS** is required to run the bundled scripts.

```bash
git clone https://github.com/Ibrahist/ample-skills.git
cp -R ample-skills/skills/ample-* /path/to/your-project/.agents/skills/
```

On Windows PowerShell:

```powershell
git clone https://github.com/Ibrahist/ample-skills.git
New-Item -ItemType Directory -Force -Path "\path\to\your-project\.agents\skills"
Copy-Item -Recurse -Force "ample-skills\skills\ample-*" "\path\to\your-project\.agents\skills\"
```

### Installing for Local Development & Contributing

Requires **Node.js >= 20 LTS** and **pnpm** (`packageManager: pnpm@10.28.0`):

```bash
git clone https://github.com/Ibrahist/ample-skills.git
cd ample-skills
pnpm install
pnpm run build
pnpm run verify
```

### Updating

Pull the latest release and overwrite the copied skill folders:

```bash
cd ample-skills
git pull origin main
cp -R skills/ample-* /path/to/your-project/.agents/skills/
```

If you develop inside the repository, re-run `pnpm install && pnpm run build` after pulling.

### Removing

Delete the four `ample-*` skill folders from your project's skills directory (and remove any `.ampleignore.json` file if you created one):

```bash
rm -rf /path/to/your-project/.agents/skills/ample-direction \
       /path/to/your-project/.agents/skills/ample-system \
       /path/to/your-project/.agents/skills/ample-audit \
       /path/to/your-project/.agents/skills/ample-refine
```

Generated design tokens (`tokens.css`, `tailwind-theme.css`, `tokens.json`, `fonts/`) are plain project files with zero runtime dependency on `ample-skills`, so your site continues working after uninstalling the skills.

## Quick Start: New Project

### Step 1: Propose 3 Distinct Directions (`ample-direction`)

Run from your project root before writing any UI code:

```bash
node .agents/skills/ample-direction/scripts/propose-directions.mjs \
  --product "Meridian Ledger" \
  --audience "European finance controllers" \
  --industry fintech \
  --tone precise,authoritative \
  --languages en,de
```

Sample output:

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

### Step 2: Generate Verified Design Tokens (`ample-system`)

Once you pick a direction (or customize individual tokens / supply an existing brand color):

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

Sample output:

```text
[OK] Wrote ample-system tokens (all) to /path/to/your-project/design-tokens using palette=nordic-ledger, font=plex-precision, button=crisp-utilitarian, icon=lucide, scale=compact-precision.
```

This creates:
- `design-tokens/tokens.css` (OKLCH light & dark tokens, self-hosted `@font-face` rules, 4-variant 6-state buttons, reduced-motion guard)
- `design-tokens/tailwind-theme.css` (Tailwind CSS v4 `@theme` bridge)
- `design-tokens/tokens.json` (W3C Design Tokens JSON with contrast and license metadata)
- `design-tokens/fonts/FONT_LICENSES.txt` (exact open licenses and Fontsource package commands to self-host the `.woff2` files)

## Quick Start: Existing Project

### Step 1: Audit Your Existing Front End (`ample-audit`)

```bash
node .agents/skills/ample-audit/scripts/run-audit.mjs ./src
```

Sample output (run against `examples/saas/before`):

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

### Step 2: Refine Approved Fixes & Verify Parity (`ample-refine`)

Apply approved fixes in small diffs, then verify findings dropped and interactive behavior/structure remained intact:

```bash
node .agents/skills/ample-refine/scripts/verify-refine.mjs \
  --before ./examples/saas/before \
  --after ./examples/saas/after
```

Sample output:

```text
ample-refine verification:
  Audit findings: 26 -> 0 (IMPROVED)
  Behavior & structure preserved: PASS
```

## Applying, Rejecting, Ignoring, and Undoing Fixes

- **Applying fixes:** Review the `ample-audit` report and tell your agent which specific rule IDs or files to fix. Apply fixes in small commits (tokens first, then surfaces/layout, then icons/copy) and run `verify-refine.mjs` plus your own tests after each step.
- **Rejecting fixes:** `ample-audit` never edits files on its own. Any recommendation you disagree with can simply be left unapproved.
- **Ignoring intentional patterns:** When your brand brief explicitly requests a flagged motif, suppress only that rule with an inline or project-level directive:
  - Next line (single rule): `<!-- ample-ignore-next-line unprompted-purple-blue-gradient -->`
  - Next line (multiple rules): `<!-- ample-ignore-next-line emoji-as-ui-icon, vague-hero-copy -->`
  - Next line (all rules): `<!-- ample-ignore-next-line -->`
  - Whole file (specific or all rules): `/* ample-ignore-file glassmorphism-everywhere */` or `<!-- ample-ignore-file -->`
  - Project allowlist (`.ampleignore.json` in scanned root):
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
- **Undoing fixes:** Because `ample-refine` works in small, focused diffs, inspect changes with `git diff` and revert a single file with `git restore <file>` or revert a refinement commit cleanly with `git revert <commit-sha>`.

## Command Reference

All scripts resolve relative paths against your current working directory (including when invoked via `pnpm --dir`) and support `-h` / `--help`. Unknown flags and invalid enum values exit non-zero with a short message.

### `propose-directions.mjs` (`pnpm run direction --`)

| Option | Description | Default |
| --- | --- | --- |
| `--product <name>` | Product or site name | `this product` |
| `--audience <desc>` | Primary audience description | `its primary users` |
| `--industry <tag>` | Validated industry tag (`saas`, `developer-tools`, `fintech`, `ecommerce`, `restaurant`, `hospitality`, `portfolio`, `agency`, `editorial`, `healthcare`, `education`, `climate`, `hardware`, `nonprofit`, `architecture`, `music`, `legal`, `craft`, `media`, `civic`) | `saas` |
| `--tone <t1,t2>` | Comma-separated validated tone tags (`precise`, `warm`, `editorial`, `playful`, `minimal`, `brutalist`, `luxurious`, `technical`, `organic`, `bold`, `calm`, `utilitarian`, `crafted`, `authoritative`, `friendly`, `avant-garde`) | `precise` |
| `--languages <l1,l2>` | Comma-separated ISO-639-1 / BCP-47 codes (`en`, `es`, `fr`, `de`, `it`, `pt`, `nl`, `sv`, `pl`, `cs`, `tr`, `sw`, `vi`, `ru`, `uk`, `bg`, `sr`, `el`, `ar`, `fa`, `he`, `hi`, `mr`, `ne`, `ja`, `zh`, `zh-hans`, `zh-cn`, `zh-sg`, `zh-hant`, `zh-tw`, `zh-hk`, `zh-mo`, `ko`, `th`) | `en` |
| `--exclude-palettes <id1,id2>` | Palette IDs to exclude so defaults aren't repeated | none |
| `--exclude-fonts <id1,id2>` | Font pairing IDs to exclude | none |
| `--json` | Emit machine-readable JSON | off |
| `-h, --help` | Print usage and exit 0 | — |

### `generate-system.mjs` (`pnpm run system --`)

| Option | Description | Default |
| --- | --- | --- |
| `--industry <tag>` | Target industry tag | none |
| `--tone <t1,t2>` | Comma-separated tone tags (repeatable) | none |
| `--languages <l1,l2>` | Comma-separated ISO-639-1 language codes for font script filtering | `en` |
| `--palette <id>` | Explicit palette ID from `palettes.json` | auto-scored |
| `--font <id>` | Explicit font pairing ID from `fonts.json` | auto-scored |
| `--button <id>` | Explicit button preset ID (`crisp-utilitarian`, `editorial-hairline`, `warm-pill`, `tactile-hardware`) | auto-scored |
| `--icon <id>` | Explicit icon set ID (`lucide`, `phosphor`, `tabler`, `heroicons`, `remixicon`, `iconoir`) | auto-scored |
| `--scale <id>` | Explicit scale preset ID (`compact-precision`, `editorial-airy`, `architectural-sharp`, `soft-concentric`) | auto-scored |
| `--exclude-palettes <id1,id2>` | Palette IDs to skip | none |
| `--exclude-fonts <id1,id2>` | Font pairing IDs to skip | none |
| `--brand-primary <color>` | Designer primary color (`oklch(L C H)` or `#RGB` / `#RRGGBB`); derives `primaryHover`, `primaryActive`, `onPrimary`, and `focusRing` for light & dark without mutating the brand color | none |
| `--brand-heading-font <family>` | Designer-supplied heading font (marked `unknown, supplied by designer`; no loading code emitted) | none |
| `--brand-body-font <family>` | Designer-supplied body font (marked `unknown, supplied by designer`; no loading code emitted) | none |
| `--format <fmt>` | `css`, `tailwind`, `json`, or `all` | `css` |
| `--font-loading <mode>` | `self-hosted` (`@font-face` + `fonts/FONT_LICENSES.txt`), `cdn` (opt-in Google Fonts `@import`), or `none` | `self-hosted` |
| `--out <dir>` | Write generated files into `<dir>` instead of stdout | stdout |
| `--force` | Write files even when a custom brand color fails WCAG 2.2 AA contrast | off |
| `-h, --help` | Print usage and exit 0 | — |

### `check-contrast.mjs` (`pnpm run check:contrast`)

Audits all 32 catalog palettes across both light and dark modes (1,408 color pairs) against WCAG 2.2 AA (`>= 4.5:1` text, `>= 3.0:1` UI controls and focus rings). Exits non-zero if any pair fails.

### `run-audit.mjs` (`pnpm run audit --`)

| Argument / Option | Description | Default |
| --- | --- | --- |
| `[target]` | File or directory to scan | `.` |
| `--json` | Emit machine-readable JSON report | off |
| `--fail-on <severity>` | Exit non-zero if findings meet threshold: `high`, `medium`, or `low` | never fail on findings |
| `-h, --help` | Print usage and exit 0 | — |

### `verify-refine.mjs` (`pnpm run refine --`)

| Option | Description | Default |
| --- | --- | --- |
| `--before <path>` | Original file or directory (required) | — |
| `--after <path>` | Refined file or directory (required) | — |
| `--json` | Emit machine-readable JSON report | off |
| `-h, --help` | Print usage and exit 0 | — |

## Design Rules Enforced Across All Skills

1. **A designer's choices always win.** Existing brand colors, fonts, logos, and mockups stay intact; skills fill only the gaps and label every proposal `[Suggestion]`.
2. **Every recommendation ties back to product and audience.** No generic advice disconnected from real users.
3. **Never replace one default with another.** Catalogs ship with 32 OKLCH palettes and 51 open-licensed font pairings tagged by industry, tone, and Unicode scripts, with seeded non-alphabetical tie-breaking and exclusion flags to prevent repeating favorites.
4. **Intentional exceptions are supported.** Use `ample-ignore-next-line`, `ample-ignore-file`, or `.ampleignore.json` whenever the brief explicitly calls for a flagged motif.
5. **Accessibility and performance outrank style.** Every catalog palette passes WCAG 2.2 AA across 44 light/dark pairs, every scale includes a `prefers-reduced-motion` guard, and self-hosted fonts are the default.

## Troubleshooting

- **`--brand-primary` failed with a WCAG 2.2 AA contrast violation and wrote no files:** Your exact brand color was not altered. Read the suggested accessible companion shade (`oklch(...)` / `#xxxxxx`) printed in the error, use it for light or dark interactive controls, or re-run with `--force` if you intend to use the brand color only as a decorative accent.
- **`Unknown language code(s)` error:** Use ISO-639-1 codes supported by the font catalog (listed in the error message). If your site uses a script not yet covered by `data/fonts.json`, supply your own verified typeface via `--brand-heading-font` / `--brand-body-font` or open a catalog PR.
- **Self-hosted `.woff2` fonts (including non-Latin & CJK subsets) aren't showing up in the browser:** `generate-system.mjs` emits per-subset `@font-face` rules with exact `unicode-range` values (`-arabic-`, `-hebrew-`, `-devanagari-`, `-thai-`, `-cyrillic-`, `-greek-`, `-vietnamese-`, `-latin-ext-`, `-japanese-`, `-chinese-simplified-`, `-chinese-traditional-`, `-korean-`) and lists every expected `.woff2` file and Fontsource package in `fonts/FONT_LICENSES.txt` without downloading binaries during generation. Install the listed `@fontsource` / `@fontsource-variable` packages and copy the listed subset files from `node_modules/<pkg>/files/` into `./fonts/`. For CJK sites (`ja`, `zh`, `zh-Hant`, `ko`) using a bundler (Vite, Next.js, Webpack), you can alternatively import `@fontsource/<slug>` directly to take advantage of Fontsource's ~120 unicode-range sliced chunks for smaller incremental downloads.
- **Mistyped `ample-ignore` rule ID warning:** If `ample-audit` prints `[WARN] ... Unknown ignore rule ID "..."`, nothing was suppressed for that token—fix the kebab-case rule ID (e.g. `vague-hero-copy`, not `vague_hero_copy`) or leave the directive blank (`<!-- ample-ignore-next-line -->`) only if you intentionally want to suppress all rules on that line.
- **`pnpm run check:bundles` fails in CI:** You edited `src/` or `data/` without updating the bundled self-contained skills. Run `pnpm run bundle:skills` and commit the updated files in `skills/ample-*/`.

## FAQ

- **Does `ample-skills` send any telemetry or make network requests?** No. Every script runs 100% offline. Even font loading defaults to self-hosted `@font-face` rather than external CDNs (`--font-loading cdn` is opt-in).
- **Do users of my project need `ample-skills` installed at runtime?** No. Generated tokens (`tokens.css`, `tailwind-theme.css`, `tokens.json`) are standalone static assets.
- **Why OKLCH instead of hex or HSL?** OKLCH has perceptually uniform lightness, making light/dark derivation and predictable contrast pairing far more reliable than HSL. `tokens.json` also includes sRGB hex fallbacks.
- **Can I use `ample-audit` as a CI gate?** Yes: run `node .agents/skills/ample-audit/scripts/run-audit.mjs ./src --fail-on high`.

## Known Limitations

- **Static analysis bounds in `ample-audit`:** Rule detection operates on static source files (`.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.astro`, `.css`, `.scss`, `.mdx`). Dynamically constructed Tailwind class names (e.g. `from-${color}-600`), runtime CSS-in-JS styles, or cards abstracted behind custom wrapper components without grid classes may not be caught.
- **Static parity bounds in `ample-refine`:** `verify-refine.mjs` checks per-file interactive element counts (`<a>`, `<button>`, `<form>`, `<input>`, `<select>`, `<textarea>`, `<h1>`), links (including JSX `href={...}`), form actions, input names, IDs, behavioral attributes (`type`, `required`, `disabled`, `method`, `for`/`htmlFor`, `target`), event handler names + values (`onClick={save}`), and page landmarks. It cannot verify JavaScript runtime logic inside handler implementations, CSS visibility regressions, or responsive visual layout—always run your own unit/E2E tests and inspect pages in a browser.
- **Script coverage bounds in `data/fonts.json`:** The 51 curated pairings cover Latin, Latin-Ext, Cyrillic, Greek, Vietnamese, Arabic, Hebrew, Devanagari, Japanese (`ja`), Simplified Chinese (`zh`, `zh-Hans`, `zh-CN`), Traditional Chinese (`zh-Hant`, `zh-TW`, `zh-HK`), Korean (`ko`), and Thai (`th`), with at least 3 distinct pairings per script. Scripts outside that set (such as Ethiopic/Amharic or Bengali) are rejected with an explicit error and require designer-supplied fonts (`--brand-heading-font` / `--brand-body-font`) until catalog pairings are contributed.
- **Mixed-script combinations:** Requesting a combination of unrelated scripts that no single font pairing covers (e.g. `--languages ar,ja,th`) intentionally fails with an error rather than recommending an incompatible font; use language-specific `:lang(...)` font stacks for such sites.

## Repository Structure

```text
ample-skills/
├── skills/
│   ├── ample-direction/   # Self-contained skill (SKILL.md + bundled script + data assets)
│   ├── ample-system/      # Self-contained skill (SKILL.md + bundled scripts + data assets)
│   ├── ample-audit/       # Self-contained skill (SKILL.md + bundled script + data assets)
│   └── ample-refine/      # Self-contained skill (SKILL.md + bundled script + data assets)
├── data/                  # Source Zod-validated JSON catalogs (32 palettes, 51 fonts, buttons, icons, scales, 10 rules)
├── src/                   # TypeScript schemas, contrast engine, scanner, markup parser, exporters, CLIs
├── tests/                 # Vitest suites, rule fixtures, standalone skill tests, and E2E sample verification
├── examples/              # SaaS, restaurant, and portfolio before/after sites with self-hosted fonts
└── docs/                  # Logo assets and rendered before/after PNG screenshots
```

## Contributing & Governance

- [Contributing Guide](CONTRIBUTING.md) — how to submit a palette, font pairing, or audit rule
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Third-Party License Notes](THIRD_PARTY_LICENSES.md)
- [MIT License](LICENSE)
