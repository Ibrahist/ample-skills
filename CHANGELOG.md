# Changelog

All notable changes to `ample-skills` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-12

### Added

- **Agent Skills (`skills/`)** compliant with the [Agent Skills specification](https://agentskills.io/specification):
  - `ample-direction`: <= 4-question intake workflow and 3 clearly distinct design direction proposals.
  - `ample-system`: OKLCH light/dark palettes, open-licensed font pairings with script coverage checks, 4-variant 6-state button specs, single icon set rules, spacing/radius/shadow/motion scales with reduced-motion safeguards, and CSS/Tailwind/JSON exporters.
  - `ample-audit`: 10 deterministic rules detecting generic AI-look patterns with `ample-ignore` directive and `.ampleignore.json` support.
  - `ample-refine`: safe small-diff workflow with offline behavioral and structural parity verification.
- **Zod-validated catalogs (`data/`)**:
  - 32 OKLCH palettes (1,408 light & dark color pairs verified against WCAG 2.2 AA).
  - 32 free, openly licensed font pairings covering Latin, Latin-Ext, Cyrillic, Greek, Vietnamese, Arabic, Hebrew, Devanagari, CJK, and Thai scripts.
  - 4 button presets, 6 open-source icon sets, 4 scale presets, and 10 audit rule specifications.
- **Sample sites (`examples/`)**: Before and after versions for a B2B SaaS (*Meridian Ledger*), Roman restaurant (*Osteria Sorella*), and hardware portfolio (*Kaito Takahashi*), complete with rendered screenshots and E2E tests.
- **CI & Governance**: GitHub Actions pipeline running typecheck, ESLint, Zod validation, WCAG 2.2 AA contrast checks, Vitest, and `skills-ref validate`, plus MIT license, contributing guide, code of conduct, security policy, issue/PR templates, and third-party license notes.
