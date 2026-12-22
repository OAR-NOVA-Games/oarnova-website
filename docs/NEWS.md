# News

Stories are JSON files in `content/news/`, one per story, named `<slug>.json`. `scripts/news.mjs` loads and validates them
and decides which are public. Routes, navigation, prerendering, sitemap, related stories, output checks and tests all read
that one list. With an empty list the site has no News: no link, no route, no homepage section.

## Entry

| Field                | Rule                                                                                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`               | Lowercase words with hyphens. Shared by both languages. Never change it after publication                                                                                                                                         |
| `status`             | `ready` (approved, waiting for its publication time; never built) or `published`. `draft` exists only in a review folder outside the repository                                                                                   |
| `category`           | `studio`, `releases`, `development`, `events`, `gameplay`, `spotlight`                                                                                                                                                            |
| `product`, `edition` | Optional. A key of `app/content/products.ts`, and one of its editions                                                                                                                                                             |
| `publishedAt`        | Required when published: the real editorial publication time with an offset, e.g. `2026-12-28T10:00:00+03:30`. It is not a product release date                                                                                   |
| `title`, `deck`      | `{ "en": …, "fa": … }`                                                                                                                                                                                                            |
| `featured`           | Optional `true`. The story leads every list, whatever its date (see below)                                                                                                                                                        |
| `order`              | Optional whole number from 1. Place among stories published at the same moment: 1 comes first, a story without it last                                                                                                            |
| `cover`              | `src` (1600×900, article header), `small` (800×450, cards), optional `thumb` (480×270, compact lists), `share` (1200×630), `width`, `height`, bilingual `alt`                                                                     |
| `body.en`, `body.fa` | Same sequence of blocks in both: `{type:"p",text}`, `{type:"h2",text}`, `{type:"list",items}`, `{type:"figure",src,width,height,alt,caption}`. Plain text only; a Latin or Persian name inside a sentence is marked automatically |

Lists show one large story and up to three compact ones, each once: the homepage, the archive (older stories follow
below) and a game page with its own stories. The large one is the featured story, chosen only among the stories this build
publishes, so a draft or scheduled feature never takes the place. With several, the newest featured one leads; with none,
the newest story. The others stay newest first. Stories with the same publication
time follow `order`, then the slug; a different time always wins over `order`, so it never moves a story past newer news.
The four YariZan stories carry 1 to 4: Grade 1, Number Builder, Bundle Builder, Combination Land. Compact thumbnails have empty `alt`, because the title beside them says
the same; the large card and the article header use the cover's `alt`.

An entry that is incomplete, unpublished, scheduled for later, uses preview media or repeats a slug is left out and named in
the build log. So is one with a field outside the table above, at any level, so an editor's note can never reach a build:
keep notes outside the repository. `publishedAt` must be a real calendar time (no February 30). A static site does not publish by itself: a scheduled story appears with the first build after its time.

## Review before publication

This repository is public, so **drafts and unapproved images never go into it**, not even on a branch. Keep them in a folder
outside: `news/*.json`, `media/**` (referenced as `/media/preview/…`) and optionally `gallery.json` (product screenshots).

```bash
npm run generate:preview -- <folder>            # .output-preview/public
node scripts/serve.mjs 4174 .output-preview/public
```

A preview stops with an error when a draft is incomplete or two drafts share a slug. A draft whose slug is already published
is taken for the private original of that story: the preview shows the published version, says so in the build log, and leaves
the original alone, so nothing has to be deleted after a publication. To review a revision of a published story, give it its
own slug meanwhile. The preview build has its own folders, shows a preview label on every draft, has no dates on them and is `noindex`.
`check-dist` fails a release that contains a draft or preview media, and `artifact` refuses a preview build. Before a release leaves the machine, `npm run check:isolation -- <folder> .output/public <archive>` searches the
release and its archive for every slug, text, media name and media checksum of the private folder that this checkout does
not publish (texts of `content/`, files of `public/media`); it names story numbers and fields only. No URL
parameter turns the preview on.

## Publish

1. The owner approves the text in both languages and the publication rights of every image.
2. Add the images to `public/media/news/<slug>/` through `scripts/import-assets.mjs`, so the manifest records source and status.
3. Copy the JSON to `content/news/<slug>.json`, point it to the new paths and set `"status": "ready"`. A ready story is
   public in the repository but in no build: `check-dist` fails a release that shows its address or title.
4. When the publication time is decided: `npm run news:date -- 2027-01-10T10:00:00+03:30 [slug …]` turns every ready
   story (or the ones named) into a published one with that time. It is the real time the story goes public, not a
   product release date.
5. `npm run generate && npm run check:dist`, then the usual pull request.
6. **Build production at or after the publication time.** The time is read when the site is built, not when it is visited:
   an archive built a second too early has no trace of the story and never gains one. So run the **Release artifact**
   workflow (which builds) after that time, check that `news/index.html` is in the archive, then deploy it. An archive
   from an earlier CI run of the same commit is not a substitute. For the same reason, compare checksums only between
   builds from the same side of the time.

Approved product screenshots live in `content/gallery.json` (by edition) and show on the YariZan page without a preview
label. `npm run test:news` also rehearses the launch with the real YariZan stories, dated to a shared rehearsal time in a
temporary copy: none is in a build made a second earlier, and all are in builds made at that time and a day later, with
their order, related stories, sitemap, canonical, hreflang, social and structured data checked in both languages
(`tests/news/launch.mjs`). It then builds a preview with the originals still in the review folder. Only a fixture build (`OAR_NEWS_DIR`) may
set that build clock, `OAR_NEWS_NOW`; a release refuses it.

`npm run test:news` builds the site with 1, 3 and 4 fixture stories and runs browser tests on them.
