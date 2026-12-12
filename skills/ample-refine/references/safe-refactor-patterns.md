# Safe Refactor Patterns for `ample-refine`

Apply these small-diff recipes without altering routes, form bindings, or content structure:

1. **`unprompted-purple-blue-gradient` → Semantic surface**:
   - Replace `bg-gradient-to-r from-purple-600 to-blue-600` with `background: var(--color-surface); border-bottom: 1px solid var(--color-border);`.
2. **`gradient-headline-text` → Solid AA foreground**:
   - Remove `bg-clip-text text-transparent` and gradient stops; set `color: var(--color-text);` and emphasize via `--font-heading` and `--tracking-heading`.
3. **`identical-three-card-row` → Asymmetric hierarchy**:
   - Convert equal 3-column clones into a 12-column split (e.g. 7-column lead feature + 5-column stacked specifications) while keeping all three original headings, descriptions, and links intact.
4. **`emoji-as-ui-icon` → Single icon set SVG**:
   - Replace emoji glyph inside `<button>` / `<a>` with an `<svg aria-hidden="true" width="18" height="18" stroke-width="var(--icon-stroke)">` from the project's single chosen icon library, preserving button label text and click handlers.
5. **`glassmorphism-everywhere` → Opaque layered surfaces**:
   - Remove `backdrop-filter: blur(...)` from cards and panels; use `var(--color-surface)` and `var(--color-surface-muted)` with crisp `1px solid var(--color-border)`. Keep blur on at most one sticky top bar if needed.
6. **`uniform-large-radius` → Concentric radius scale**:
   - Replace repeated `24px` / `rounded-3xl` with `--radius-lg` on outer panels, `--radius-md` on buttons, and `--radius-sm` on inputs and tags.
7. **`centered-everything-layout` → Left reading rail**:
   - Align headers, body prose, and feature lists to the left rail (`text-align: left`) inside a comfortable max-width container (`72rem`), reserving centered alignment only for compact single-line callouts if appropriate.
8. **`vague-hero-copy` → Concrete product copy**:
   - Replace buzzwords ("Unlock the power of…") with factual product statements derived from the brief, keeping exact heading hierarchy (`<h1>`, `<p>`).
9. **`invented-testimonials-or-stats` → Verifiable product specifics**:
   - Replace fabricated numbers ("10x faster", "Trusted by 10,000+ teams") and fictional quotes ("Sarah Chen, CEO at TechCorp") with real specifications, transparent pricing, or sourcing facts while keeping section landmarks intact.
10. **`missing-reduced-motion-guard` → Reduced-motion media query**:
    - Add `@media (prefers-reduced-motion: reduce)` disabling animations/transitions (or Tailwind `motion-reduce:animate-none`) without removing functional loading states.
