# Changelog

## 2.0.0 — 2026-12-22

OAR NOVA Games 2.0 — Worlds in Motion.

- News: the four launch stories about YariZan are published.
- News: stories published at the same moment follow an editorial `order`; a local preview keeps working after its drafts are published.
- Header: clear glass over the journey, solid under the pointer or with keyboard focus.
- Fixed: a painted object of the journey could disappear before its cut-out had loaded, or for good when it failed to load.
- Fixed: Safari's engine could lose a startup script on quick page changes and leave the page empty; it now loads once more.
- Fixed: entrances crawled on for seconds when a busy device drew few frames.
- Whole site redesigned in the direction of the journey: new header, footer, 404, studio, games, product and contact pages.
- Header: floating glass over the journey in the colour of the current world, a compact bar everywhere else, and a full-screen
  menu on phones. Footer: closing scene with the orbit, the spark as "Back to top", legal links and the Group endorsement.
- The journey's chapters are linked by moving props (grid, star, window, paper plane, orbit) that follow the scroll position.
- New `/platforms/meepluna/` page. Meepluna stays in development, with no way to play and no external link.
- YariZan: Grade 1 edition, three separate games, support link; links to Persian pages are labelled on English pages.
- News: archive, stories, homepage section and related stories, built from `content/news`.
- OAR NOVA Group is introduced on the studio page and named in the footer.
- Contact details have copy buttons.
- Fixed: a key or tap while the page was starting after a refresh could throw the visitor back to the URL's hash, and Safari
  always did so.
- Homepage: six-chapter cinematic journey (Origin, Dooma, Chista, YariZan, Meepluna, Nova) with orbital navigation, optional
  playback and a "Skip to studio" link. Reduced motion, short screens and browsers without JavaScript get plain sections.
- Product registry `app/content/products.ts`: type, operator, lifecycle, destinations, visibility and typed actions. The
  external-link gate now reads it.
- YariZan is shown as released for Windows, with links to its official store and download pages. No prices on this site.
- Navigation: Board Games (Meepluna chapter) and Studio; the language switch keeps the current chapter. Contact offers
  "Business & press" and "Game support".
- Fixed: browser back and refresh lost the scroll position on pages with motion.
- Chista page: «Gifts and offers» section with public CHISTA campaigns read at runtime from the same-origin feed
  `/feeds/chista/promotions.json`: title, description, dates and state; a copyable public code; a link to the game and
  how to redeem it. 404 (no feed route yet) shows nothing; other failures show a short fallback note. CSP unchanged.
- Unit tests for the feed parser (untrusted input) and E2E tests for EN/FA rendering, copying, fallback and axe.
- Accessibility: e-mail addresses, game hosts and the studio logo are marked as English on Persian pages, the language
  switch tooltip is in its target language, and promotion links announce that they open a new tab.

## 1.0.2 — 2026-10-20

- Contact: studio phone number 0936-964-2754 as a `tel:` link on the contact page (third channel), in the footer and in the `Organization` structured data; Persian digits on Persian pages.
- Contact copy mentions calling; footer column heading is now "Get in touch".
- E2E checks for the phone link on both contact pages and in the footer.

## 1.0.1 — tagged, not released

- Home, YariZan chapter: on phones the logo is centred on the book again. It was pushed toward the grade tabs (right in English, left in Persian) and overlapped them.
- E2E regression test for the logo position at eight widths in both languages.

## 1.0.0 — 2026-10-18

First implementation of the studio website (Worlds in Motion).

- Bilingual static site: EN at `/`, FA at `/fa/`; Home, Games, Dooma, Chista, YariZan, About, Contact, 404.
- Homepage chapters with distinct compositions for Dooma, Chista and YariZan using approved brand assets.
- GSAP + ScrollTrigger motion system with lifecycle cleanup, reduced-motion, no-JS and failure fallbacks.
- Typed game manifest with permanent URLs; official contact addresses as `mailto:` links.
- SEO: canonical, hreflang, Open Graph, JSON-LD, sitemap, robots, real 404 pages.
- CSP-compatible output (`script-src 'self'`), reproducible versioned artifact.
- Unit, static-output, E2E (3 viewports × 2 languages), axe accessibility and Caddy smoke tests; CI and release workflows.
- Asset provenance manifest and infrastructure handoff.
- Natural Persian copy across all pages; controller-symbol favicon.
- Performance: subset fonts, hero-art preload, smaller header mark (mobile Lighthouse ≥ 91 over HTTP/2).
- Layout audit at eight unusual widths; fixes for 320 px headline/header and ≥ 1920 px hero balance.
- Caching: only content-hashed `/_nuxt/` bundles are immutable; the Nuxt build manifest and `version.json` always revalidate; payloads, sitemap and robots are cached like HTML.
- SEO: sitemap `lastmod`, `Organization` + `WebSite` structured data, search-console launch steps.
- Owner decisions recorded (assets, taglines, statuses); manual screen-reader review tracked in issue #2.
- Release workflow: tag must be a version tag on `main` matching `package.json`; reproducibility proven in the run.
