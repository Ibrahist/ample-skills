# Accessibility, Script Coverage & Font Licensing

## WCAG 2.2 AA Contrast Thresholds

`src/system/contrast.ts` converts OKLCH to linear sRGB via Björn Ottosson's OKLab matrices and evaluates WCAG 2.2 relative luminance ratios across 22 pairs per mode (44 pairs per palette):

- **>= 4.5:1 (Normal Text)**: `text` on `bg`/`surface`/`surfaceMuted`; `textMuted` on `bg`/`surface`; `onPrimary` on `primary`/`primaryHover`/`primaryActive`; `onSecondary` on `secondary`/`secondaryHover`; `onAccent` on `accent`; `onDanger` on `danger`/`dangerHover`; `onSuccess` on `success`; `onWarning` on `warning`.
- **>= 3.0:1 (Non-Text UI Controls & Focus Indicators)**: `primary` on `bg`/`surface`; `danger` on `bg`; `borderStrong` on `bg`/`surface`; `focusRing` on `bg`/`surface`.

## Font Licensing Policy

Only free, openly licensed fonts are permitted in `data/fonts.json`:
- `OFL-1.1` (SIL Open Font License 1.1)
- `Apache-2.0`
- `MIT`
- `UFL-1.0` (Ubuntu Font License 1.0)

Every generated CSS header and JSON export explicitly states the license for each font family.

## Script & Language Verification

When `--languages` is passed, `resolveScriptsForLanguages()` maps ISO language codes to required Unicode scripts (`latin`, `latin-ext`, `cyrillic`, `greek`, `vietnamese`, `arabic`, `hebrew`, `devanagari`, `cjk`, `thai`) and filters `data/fonts.json` so both heading and body fonts natively support every required script.
