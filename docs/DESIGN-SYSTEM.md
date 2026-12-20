# Design system — Worlds in Motion

Thesis: one dark studio identity framing different vocabularies of play. The studio surface is deep ink with controlled warm
reflections and one gold line that starts as the spark of the homepage. Each product brings its own material and light, and
its palette stays local.

## Surfaces (`app/assets/css/main.css`)

A section sets a theme; components only read `--bg`, `--fg`, `--soft` (secondary text), `--tone` (accent), `--on-tone` and
`--rule` (hairlines).

| Theme         | Background      | Accent              | Used by                                      |
| ------------- | --------------- | ------------------- | -------------------------------------------- |
| Studio (root) | `#070b12`       | gold `#ecc07a`      | Shell, studio, about, news, contact, footer  |
| `.w-dooma`    | `#04101f`       | edge blue `#80d7ff` | Dooma                                        |
| `.w-chista`   | `#050d1f`       | `#f1d49f`           | Chista                                       |
| `.w-yarizan`  | paper `#f4ead8` | red `#8c3312`       | YariZan and its stories (the light contrast) |
| `.w-meepluna` | `#0d0520`       | violet `#d0b5ff`    | Meepluna                                     |

Group accents (ink `#081324`, champagne `#e9c47e`, ivory `#f9f4e9`, bronze `#865b21`) appear only inside the official Group
lockup.

## Typography

| Role        | Latin                                                | Persian                                            |
| ----------- | ---------------------------------------------------- | -------------------------------------------------- |
| Display     | Archivo (variable), condensed, heavy, tight tracking | Vazirmatn 900, natural wrapping, no added tracking |
| Body / UI   | Archivo 100% width                                   | Vazirmatn, taller line height                      |
| Meta labels | Archivo, small                                       | Vazirmatn, Persian digits, no tracking             |

Both fonts are OFL 1.1, self-hosted with `font-display: swap` and trimmed by `scripts/build-fonts.mjs` to the glyphs and
variation ranges the design uses. Only the page language's face is preloaded. `MixedText` marks Latin names in Persian text
and Persian names in English text with `lang` and isolates their direction.

## Composition rules

- Type classes `.h-page`, `.h-section`, `.h-item`, `.lede`, `.prose`; layout `.band`, `.surface`; actions `.act`,
  `.act.primary`, `.text-link`. Interactive targets are at least 44 px.
- Asymmetric, editorial, full-width art. No grids of cards, no pinned journey outside the homepage.
- Homepage journey: art on the physical left, text and orbit on the physical right in **both** languages; on portrait screens
  art on top, text below. Playback controls have their own row on compact screens.
- Status is always a labelled chip, never colour alone.
- Persian is composed, not mirrored: logical properties, its own type scale, physical positions only where art demands it.

## Brand assets

Studio mark: white line art, only on dark surfaces, never recoloured. Game logos appear unchanged on their
own chapter colours with clear space. The Group lockup is the original vector file in the footer and on the
about page; it is never merged with the studio mark. See [ASSET-PROVENANCE.md](ASSET-PROVENANCE.md).
