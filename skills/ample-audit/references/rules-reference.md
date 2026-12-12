# ample-audit Rules Reference

All 10 deterministic rules are defined in `data/audit-rules.json` and validated with Zod (`src/schemas/audit-rule.ts`).

| Rule ID | Severity | Category | What It Flags | Brief Exception |
| --- | --- | --- | --- | --- |
| `unprompted-purple-blue-gradient` | High | Color | Generic purple/indigo-to-blue/cyan gradients in Tailwind classes or CSS `linear-gradient` | Brand identity explicitly uses purple-to-blue gradients |
| `gradient-headline-text` | High | Typography | `bg-clip-text text-transparent` or `background-clip: text` on headings | Campaign art direction where every stop passes WCAG 2.2 AA |
| `identical-three-card-row` | Medium | Layout | Uniform 3-column grids with 3 structurally identical cards (same classes, heading + blurb) | Pricing tier comparisons or structured parallel menu columns |
| `emoji-as-ui-icon` | Medium | Iconography | System emojis inside buttons, links, headings, nav, or icon spans | User-generated content, chat reactions, or explicit playful voice |
| `glassmorphism-everywhere` | Medium | Surface | `backdrop-blur` / `backdrop-filter: blur(...)` repeated across 2+ surfaces or 3+ glass cards | Single sticky navigation chrome with opaque fallback and AA contrast |
| `uniform-large-radius` | Medium | Surface | Oversized radius (`rounded-2xl`/`3xl`, `>= 20px`) stamped across 4+ elements with no smaller scale | Soft consumer brand with concentric inner radius hierarchy |
| `centered-everything-layout` | Medium | Layout | `text-center` / `text-align: center` used across 4+ blocks without a left-aligned rail | Single-screen invitation or compact ceremonial card |
| `vague-hero-copy` | High | Copy | Buzzword slogans ("Unlock the power of", "Revolutionize your", "Next-generation platform", etc.) | Client-owned trademarked tagline |
| `invented-testimonials-or-stats` | High | Trust | Fabricated numbers ("10x faster", "Trusted by 10,000+ teams", "99.99% satisfaction") or fake quotes ("Sarah Chen, CEO at TechCorp") | Verified, cited real customer metrics or documented quotes |
| `missing-reduced-motion-guard` | High | Accessibility | CSS animations/`@keyframes` or Tailwind `animate-bounce`/`pulse`/`ping`/`spin` without `prefers-reduced-motion` or `motion-reduce:` | Essential progress indicator with reduced-motion fallback |

## Ignore Comment Syntax

All comment syntaxes (HTML `<!-- -->`, JSX `{/* */}`, CSS `/* */`, JS `//`) are supported:

```html
<!-- ample-ignore-next-line unprompted-purple-blue-gradient -->
<header class="bg-gradient-to-r from-purple-600 to-blue-600">...</header>
```

```css
/* ample-ignore-file missing-reduced-motion-guard */
```

```json
// .ampleignore.json in project root
{
  "allowRules": [
    {
      "ruleId": "unprompted-purple-blue-gradient",
      "reason": "Client brand guide specifies violet-to-cobalt gradient on hero banner."
    }
  ]
}
```
