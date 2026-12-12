# Third-Party Licenses & Attribution

`ample-skills` is released under the [MIT License](LICENSE). All skill instructions, scanner rules, OKLCH palettes, and sample sites in this repository are original work; no text or data has been copied from other design skills.

The catalogs in `data/` reference the following third-party open-source fonts, icon libraries, and software packages by metadata only (no font binaries or icon SVGs from third-party libraries are redistributed in `data/`):

## Referenced Open-Source Font Families (`data/fonts.json`)

| Font Family | License | Source |
| --- | --- | --- |
| Albert Sans, Anuphan, Archivo, Atkinson Hyperlegible Next, Bitter, Bodoni Moda, Bricolage Grotesque, Cairo, Chivo, Chivo Mono, Cormorant Garamond, Crimson Pro, DM Sans, Epilogue, Fira Code, Fraunces, Heebo, Hind, IBM Plex Mono, IBM Plex Sans, IBM Plex Sans Arabic, Instrument Serif, Inter, JetBrains Mono, Karla, Libre Baskerville, Literata, Lora, Manrope, Martian Mono, Mulish, Newsreader, Noto Sans JP, Noto Serif JP, Nunito Sans, Open Sans, Outfit, Playfair Display, Plus Jakarta Sans, Public Sans, Red Hat Display, Red Hat Mono, Red Hat Text, Rubik, Sarabun, Sora, Source Sans 3, Source Serif 4, Space Grotesk, Spectral, Syne, Tiro Devanagari Hindi, Unbounded, Vollkorn, Work Sans | SIL Open Font License 1.1 (`OFL-1.1`) | https://scripts.sil.org/OFL · https://fonts.google.com |
| Roboto Slab | Apache License 2.0 (`Apache-2.0`) | https://www.apache.org/licenses/LICENSE-2.0 · https://fonts.google.com/specimen/Roboto+Slab |

## Referenced Open-Source Icon Libraries (`data/icons.json`)

| Icon Set | License | Homepage |
| --- | --- | --- |
| Lucide | ISC | https://lucide.dev |
| Phosphor Icons | MIT | https://phosphoricons.com |
| Tabler Icons | MIT | https://tabler.io/icons |
| Heroicons | MIT | https://heroicons.com |
| Remix Icon | Apache-2.0 | https://remixicon.com |
| Iconoir | MIT | https://iconoir.com |

## Color Science & Specification References

- **OKLab / OKLCH conversion matrices**: Björn Ottosson, *A perceptual color space for image processing* (2020), MIT / Public Domain formula.
- **WCAG 2.2 Relative Luminance & Contrast Ratio**: W3C Web Content Accessibility Guidelines (WCAG) 2.2.
- **Agent Skills Specification**: https://agentskills.io/specification.

## Runtime & Build Dependencies (`package.json`)

- `zod` — MIT License
- `yaml` — ISC License
- `typescript` — Apache-2.0 License
- `vitest` — MIT License
- `eslint` / `typescript-eslint` — MIT License
- `tsx` — MIT License
