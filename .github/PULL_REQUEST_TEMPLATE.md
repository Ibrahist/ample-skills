## Summary

<!-- Describe what this PR adds or changes and why. -->

## Type of Change

- [ ] New or updated Agent Skill (`skills/*/SKILL.md` under 500 lines)
- [ ] New palette (`data/palettes.json`) — light & dark OKLCH passing WCAG 2.2 AA
- [ ] New font pairing (`data/fonts.json`) — free open license + verified script coverage
- [ ] New or improved `ample-audit` rule (`data/audit-rules.json`, `src/audit/`, positive & negative fixtures)
- [ ] Bug fix or documentation update

## Verification Checklist

- [ ] `pnpm run typecheck` passes
- [ ] `pnpm run lint` passes
- [ ] `pnpm run check:data` passes (Zod schema validation)
- [ ] `pnpm run check:contrast` passes (100% WCAG 2.2 AA across all palettes)
- [ ] `pnpm run check:skills` passes (Agent Skills spec + `< 500` lines per `SKILL.md`)
- [ ] `pnpm run test` passes (including positive & negative fixtures for any rule change)
- [ ] All scripts run offline with zero telemetry
- [ ] No copied content from other design skills without compatible license & attribution
