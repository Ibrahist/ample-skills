# Contributing to ample-skills

Thank you for helping front-end developers ship deliberately designed, accessible websites! Every contribution must preserve our core principles:

- **Originality & licensing:** Never copy text, prompts, or data from other design skills unless their license explicitly permits it and full attribution is added to [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
- **Offline & telemetry-free:** All scripts must execute locally with zero network requests and zero telemetry.
- **Accessibility first:** Every palette pair must pass WCAG 2.2 AA (`>= 4.5:1` text, `>= 3.0:1` UI controls & focus indicators), and every motion preset must respect `prefers-reduced-motion`.

## Development Setup

```bash
pnpm install
pnpm run verify
```

`pnpm run verify` runs TypeScript typechecking, ESLint, Zod catalog validation, WCAG 2.2 AA contrast verification on all palettes, Agent Skills spec validation, and the full Vitest test suite.

---

## Submitting a New Palette (`data/palettes.json`)

1. Choose a unique kebab-case `id` and a grounded art-direction name (e.g., `nordic-ledger`, `roman-terracotta`).
2. Provide **both** `light` and `dark` maps using valid CSS `oklch(L C H)` values for every semantic token defined in `src/schemas/palette.ts`.
3. Tag the palette accurately with `industries`, `tones`, and `temperature` (`warm`, `cool`, or `neutral`). Avoid duplicating existing hue/tone niches.
4. Run `pnpm run check:data` and `pnpm run check:contrast` to confirm all 44 light & dark pairs pass WCAG 2.2 AA.

## Submitting a New Font Pairing (`data/fonts.json`)

1. Use **free, openly licensed fonts only** (`OFL-1.1`, `Apache-2.0`, `MIT`, or `UFL-1.0`). Proprietary or trial fonts will not be accepted.
2. Include exact `license`, `licenseUrl`, `sourceUrl`, `weights`, `fallbackStack`, `variable`, and verified Unicode `scripts` (`latin`, `latin-ext`, `cyrillic`, `greek`, `vietnamese`, `arabic`, `hebrew`, `devanagari`, `cjk`, `thai`) for `heading`, `body`, and optional `mono`.
3. Add the font families and licenses to [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
4. Run `pnpm run check:data` and `pnpm run test`.

## Submitting a New Audit Rule (`ample-audit`)

1. Add rule metadata to `data/audit-rules.json` conforming to `src/schemas/audit-rule.ts`, including `severity`, `whyItMatters`, `fixGuidance`, `briefException`, and `examples`.
2. Implement the deterministic detector in `src/audit/scanner.ts`. Keep false positives low and ensure `ample-ignore` directives automatically suppress the rule.
3. Add **both** a positive fixture (`tests/fixtures/audit/bad/<rule>.{html,css}`) that MUST trigger the rule and a negative fixture (`tests/fixtures/audit/good/<rule>.{html,css}`) that MUST NOT trigger it, then register the pair in `tests/audit.test.ts`.
4. Document the rule in `skills/ample-audit/references/rules-reference.md` and keep `skills/ample-audit/SKILL.md` under 500 lines.
5. Run `pnpm run verify`.

## Editing Agent Skills (`skills/*/SKILL.md`)

- Follow the [Agent Skills specification](https://agentskills.io/specification).
- Keep YAML frontmatter `name` identical to the parent directory name.
- Keep each `SKILL.md` strictly under **500 lines**; move tables, examples, and edge cases into `references/`.
- Keep instructions vendor-neutral so any compatible agent can follow them.
