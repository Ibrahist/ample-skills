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

Built for developers working without a designer—or with only a partial brand kit (a logo, one brand color, or a rough mockup). Every skill follows the vendor-neutral Agent Skills specification, runs deterministic checks completely offline, sends zero telemetry, and puts accessibility and designer intent ahead of style.

---

## What's Included

| Skill | Purpose | Key Guarantees |
| --- | --- | --- |
| [`ample-direction`](skills/ample-direction/SKILL.md) | Set visual direction **before any UI code** | Asks at most 4 questions; proposes 3 clearly different directions with one-line reasons tied to product & audience |
| [`ample-system`](skills/ample-system/SKILL.md) | Turn a direction into accessible design tokens | 32 OKLCH light/dark palettes (100% WCAG 2.2 AA), 32 open-licensed font pairings with script checks, 4-variant 6-state buttons, 1 icon set per project, spacing/radius/shadow/motion scales; exports CSS variables, Tailwind `@theme`, and JSON |
| [`ample-audit`](skills/ample-audit/SKILL.md) | Scan existing codebases for generic AI clichés | 10 deterministic rules with exact file, line, severity, rationale, fix, and `ample-ignore` comment support |
| [`ample-refine`](skills/ample-refine/SKILL.md) | Apply approved audit fixes safely | Small diffs verified offline to reduce audit findings while preserving links, forms, event handlers, and landmarks |

## Before & After Examples

Three complete sample sites live in [`examples/`](examples/)—each starting with planted AI-generated clichés (`before/`) and refined with distinct `ample-system` tokens (`after/`). All three refined sites pass `ample-audit` with **0 findings**, preserve 100% of interactive behavior, pass **WCAG 2.2 AA** across light and dark modes, and look unmistakably distinct from one another.

### 1. B2B Treasury SaaS — *Meridian Ledger*
Palette: `nordic-ledger` · Fonts: `IBM Plex Sans` + `IBM Plex Mono` (`OFL-1.1`) · Buttons: `crisp-utilitarian` · Icons: `Lucide` (`ISC`)

| Before (`ample-audit`: 27 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![SaaS Before](docs/screenshots/saas-before.png) | ![SaaS After](docs/screenshots/saas-after.png) |

### 2. Wood-Fired Roman Restaurant — *Osteria Sorella*
Palette: `roman-terracotta` · Fonts: `Fraunces` + `Plus Jakarta Sans` (`OFL-1.1`) · Buttons: `editorial-hairline` · Icons: `Phosphor` (`MIT`)

| Before (`ample-audit`: 21 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![Restaurant Before](docs/screenshots/restaurant-before.png) | ![Restaurant After](docs/screenshots/restaurant-after.png) |

### 3. Industrial Hardware Portfolio — *Kaito Takahashi*
Palette: `tokyo-vermilion` · Fonts: `Space Grotesk` + `IBM Plex Sans` + `JetBrains Mono` (`OFL-1.1`) · Buttons: `tactile-hardware` · Icons: `Remix Icon` (`Apache-2.0`)

| Before (`ample-audit`: 20 findings) | After (`ample-audit`: 0 findings) |
| --- | --- |
| ![Portfolio Before](docs/screenshots/portfolio-before.png) | ![Portfolio After](docs/screenshots/portfolio-after.png) |

## Installation

`ample-skills` follows the open [Agent Skills specification](https://agentskills.io/specification), so the four skill directories under `skills/` work across any compatible agent.

### 1. Clone and install deterministic offline scripts

Requires Node.js >= 20 LTS and pnpm >= 9:

```bash
git clone https://github.com/ample-skills/ample-skills.git
cd ample-skills
pnpm install
pnpm run build
```

### 2. Link or copy skills into your coding agent

Copy or symlink `skills/ample-direction`, `skills/ample-system`, `skills/ample-audit`, and `skills/ample-refine` into your agent's skills directory:

- **Project-local (any Agent Skills-compatible agent)**: copy `skills/ample-*` into `.agents/skills/` (or your agent's project skill root)
- **Antigravity**: copy or symlink into `~/.gemini/antigravity/skills/` or `<workspace>/.agents/skills/`
- **Claude Code**: copy or symlink into `~/.claude/skills/` or `<workspace>/.claude/skills/`
- **Codex / Cursor / other compatible agents**: point the agent's skill loader at `skills/`

## CLI Quickstart (100% Offline, Zero Telemetry)

```bash
# 1. Propose 3 distinct directions before writing UI code
pnpm run direction -- \
  --product "Meridian Ledger" \
  --audience "European finance controllers" \
  --industry fintech \
  --tone precise,authoritative \
  --languages en,de

# 2. Generate verified OKLCH CSS variables, Tailwind @theme, and JSON tokens
pnpm run system -- \
  --industry fintech \
  --tone precise,minimal \
  --languages en,de \
  --format all \
  --out ./design-tokens

# 3. Audit an existing project for generic AI patterns
pnpm run audit -- ./examples/saas/before

# 4. Verify a refinement reduced findings without breaking links/forms/landmarks
pnpm run refine -- --before ./examples/saas/before --after ./examples/saas/after

# 5. Run full repository verification (typecheck, lint, Zod schemas, 1,408 contrast checks, skill validation, Vitest)
pnpm run verify
```

## Design Rules Enforced Across All Skills

1. **A designer's choices always win.** Existing brand colors, fonts, logos, and mockups stay intact; skills fill only the gaps and label every proposal `[Suggestion]`.
2. **Every recommendation ties back to product and audience.** No generic advice disconnected from real users.
3. **Never replace one default with another.** Catalogs ship with 32 palettes and 32 open-licensed font pairings tagged by industry, tone, and Unicode scripts, with exclusion flags to prevent repeating favorites.
4. **Intentional exceptions are supported.** Use `ample-ignore-next-line <rule-id>`, `ample-ignore-file <rule-id>`, or `.ampleignore.json` whenever the brief explicitly calls for a flagged motif.
5. **Accessibility and performance outrank style.** Every palette passes WCAG 2.2 AA across 44 light/dark color pairs, and every scale includes a `prefers-reduced-motion` guard.

## Repository Structure

```text
ample-skills/
├── skills/
│   ├── ample-direction/   # Intake (<=4 Qs) + 3 distinct direction proposals
│   ├── ample-system/      # OKLCH palettes, fonts, buttons, icons, scales & exporters
│   ├── ample-audit/       # 10 deterministic rules + ignore directives
│   └── ample-refine/      # Safe small-diff refinement workflow + parity verifier
├── data/                  # Zod-validated JSON catalogs (32 palettes, 32 fonts, buttons, icons, scales, 10 rules)
├── src/                   # TypeScript schemas, contrast engine, scanner, generators, CLIs
├── tests/                 # Vitest suites + positive/negative fixtures for all 10 rules + E2E examples
├── examples/              # SaaS, restaurant, and portfolio before/after sites
└── docs/screenshots/      # Rendered before/after PNG comparisons
```

## Contributing & Governance

- [Contributing Guide](CONTRIBUTING.md) — how to submit a palette, font pairing, or audit rule
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Third-Party License Notes](THIRD_PARTY_LICENSES.md)
- [MIT License](LICENSE)
