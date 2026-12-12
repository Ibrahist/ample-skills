# Token Architecture Reference

## Semantic Colour Roles (OKLCH)

Every palette in `data/palettes.json` provides both `light` and `dark` maps using perceptual OKLCH coordinates:

- **Surfaces**: `--color-bg`, `--color-surface`, `--color-surface-muted`
- **Borders**: `--color-border`, `--color-border-strong`
- **Typography**: `--color-text`, `--color-text-muted`
- **Primary actions**: `--color-primary`, `--color-primary-hover`, `--color-primary-active`, `--color-on-primary`
- **Secondary actions**: `--color-secondary`, `--color-secondary-hover`, `--color-on-secondary`
- **Accent**: `--color-accent`, `--color-on-accent`
- **Feedback**: `--color-danger`, `--color-danger-hover`, `--color-on-danger`, `--color-success`, `--color-on-success`, `--color-warning`, `--color-on-warning`
- **Focus**: `--color-focus-ring`

## Button Variants & States

Every button preset in `data/buttons.json` defines:
- **4 variants**: `primary`, `secondary`, `tertiary`, `destructive`
- **6 states**: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading` (`[aria-busy="true"]`)
- **3 sizes**: `sm`, `md`, `lg` specifying `height`, `paddingX`, `paddingY`, `fontSize`, `gap`, and `iconSize`, plus preset `radius`, `fontWeight`, and `letterSpacing`.

## Export Formats

1. **`tokens.css`** — Framework-agnostic `:root` + `[data-theme="dark"]` + `@media (prefers-color-scheme: dark)` CSS variables, button state classes, and `@media (prefers-reduced-motion: reduce)` safeguard.
2. **`tailwind-theme.css`** — Tailwind CSS v4 `@theme` bridge pointing directly to the CSS custom properties.
3. **`tokens.json`** — W3C Design Tokens Format (`$type` / `$value`) with OKLCH values, sRGB hex fallbacks, font licenses, icon rules, and contrast metadata.
