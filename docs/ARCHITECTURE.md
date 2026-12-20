# Architecture

## Shape

One Nuxt 4 application rendered entirely at build time (`nuxt generate`, Nitro `static` preset).
The output in `.output/public` is served by Caddy behind Traefik and the Pars Pack CDN.
There is no runtime API, no server code, no client-side data fetching beyond Nuxt's own
prerendered `_payload.json` files for client-side navigation.

```
content (typed TS)  ─┐
news (JSON)         ─┤
copy EN/FA          ─┼─> Vue pages/components ─> nuxt generate ─> scripts/postbuild.mjs ─> .output/public ─> artifact
media + manifest    ─┘                                               (404s, CSP, sitemap)
```

## Routing

- Pages live once in `app/pages/`. The `pages:extend` hook in `nuxt.config.ts` clones every route
  under `/fa/` (`fa-<name>`). Locale is derived from the path (`useLocale`), never from a cookie or
  `Accept-Language`, so URLs are stable and shareable.
- All routes are listed in `scripts/routes.mjs` (shared by Nuxt prerender, sitemap, checks and tests): 16 without news,
  plus `/news/` and one page per story in both languages ([NEWS.md](NEWS.md)). Canonical URLs use a trailing slash.
- `/platforms/meepluna/` is a platform page. Meepluna is never part of `gameSlugs`.
- Unknown paths: `app/pages/[...slug].vue` (static server) and `app/error.vue` (client navigation)
  render the same `NotFound` view. Build-time copies become `/404.html` and `/fa/404.html`.

## Post-build (`scripts/postbuild.mjs`)

1. Publishes the prerendered not-found views as `404.html` / `fa/404.html`; removes Nuxt's SPA shell `200.html`.
2. Moves each executable inline `<script>` into `/_nuxt/inline.<sha256>.js` (production CSP is
   `script-src 'self'`; Nuxt's import map is disabled via `experimental.entryImportMap: false`).
3. Writes `sitemap.xml` (with hreflang alternates) and `version.json` (package version, commit, commit time).

## Products (`app/content/products.ts`)

One typed registry answers separate questions, so none is inferred from another:

| Field                    | Question                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `type`                   | Game or platform? Platforms are never in `gameSlugs` or the games pages                   |
| `operator`               | Which public organization operates it today? (`organizations`, used for structured data)  |
| `lifecycle`              | How far is the product itself? (`in-development`, `released`)                             |
| `site.url`, `site.state` | Canonical destination, and whether the website may link to it (`none`, `preview`, `live`) |
| `showcase`               | Internal page, or `null` until it exists                                                  |
| `store`                  | Verified purchase and download pages on the product site. No prices here                  |
| `visibility`             | Where the studio site shows the product, independent of who operates it                   |
| `actions`                | Ordered calls to action; `productActions()` drops those without a destination             |

States are changed by hand after verification; builds never probe the network. `scripts/check-dist.mjs` derives the allowed
external links from this file, so an unapproved destination fails the build. The registry holds public facts only: this
repository is public, and unannounced organizational plans do not belong here.

YariZan additionally lists its `editions` (a grade package and separately sold games) and `site.language`, so actions that lead
to a page in another language say so before the visitor leaves.

## Build lanes

| Build    | Command                                | Output             | Contains                               |
| -------- | -------------------------------------- | ------------------ | -------------------------------------- |
| Release  | `npm run generate`                     | `.output/`         | Published stories only                 |
| Preview  | `npm run generate:preview -- <folder>` | `.output-preview/` | Also drafts and media from outside Git |
| Fixtures | `npm run test:news`                    | `.output-fixture/` | Test stories                           |

## Determinism

`buildId` is the git commit SHA, `version.json` uses commit time, and `scripts/artifact.mjs` creates a
sorted, owner-0, fixed-mtime tar compressed with `gzip -n`. CI builds twice and compares the archive hash.

## Client JavaScript

Vue hydration + router for instant page transitions; GSAP and ScrollTrigger are dynamically imported
on the client only (separate chunk) by `useMotion`. The site is complete without JavaScript.

## Decisions

- **No `@nuxtjs/i18n`.** Two languages, path prefix only: a 15-line hook plus typed dictionaries is
  smaller and gives exact control over static routes, `lang`/`dir` and hreflang.
- **No `@nuxt/image`.** Derivatives are produced once by `scripts/import-assets.mjs` (sharp) and
  committed with checksums; nothing is transformed at build or request time.
- **No CMS / database.** Content changes are code review changes; news entries are JSON files.
