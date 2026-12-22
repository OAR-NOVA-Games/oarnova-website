# Motion specification

Motion supports reading order and the identity of each world. It is never the only carrier of
meaning and never hijacks scrolling: no wheel, touch or key event is cancelled. Only the homepage journey uses
sticky scenes, and only its ambient light loops; a button next to the chapter counter stops it.

## Lifecycle (`app/composables/useMotion.ts`)

- GSAP + ScrollTrigger are imported dynamically on the client after mount (separate chunk, never
  during prerender).
- Each component's choreography runs inside one `gsap.context(…, root)`; `ctx.revert()` on unmount
  kills its tweens and ScrollTriggers and restores inline styles. Route changes and language switches
  therefore never leak triggers (E2E asserts `orphans() === 0` after navigation).
- `prefers-reduced-motion: reduce` → nothing is created; content is in its final state.
- Below 768 px (`compact`) scrubbed parallax is skipped and offsets are reduced.
- Scroll position: ScrollTrigger would reset `history.scrollRestoration` to `auto` after every refresh, and vue-router
  saves positions only under `manual`. `useMotion` pins `manual` inside the site and hands `auto` back on `pagehide`;
  `app/router.options.ts` stops Nuxt from jumping to the URL's hash after a refresh, and keeps the place in
  `sessionStorage` for Safari, which would go to the hash by itself. Back and refresh keep the place.
- After `document.fonts.ready`, `ScrollTrigger.refresh()` recomputes positions once.

## Homepage journey (`JourneyStage.vue`, `useJourney.ts`)

Six chapters: Origin, Dooma, Chista, YariZan, Meepluna (`#tabletop`), Nova (`#nova`). Three layers of behaviour:

1. **Plain sections** — reduced motion, viewports under 600 px high (landscape phones, 200% zoom) and no JavaScript.
   Ordinary stacked sections with the same text, links and orbit.
2. **Sticky track (CSS only)** — motion allowed and scripting available. Each chapter owns 150svh of scrolling, so
   anchors, refresh and the page height are final before any script runs. If the bundle never loads, scenes slide over
   each other and every chapter can still be reached.
3. **Live stage** — `useJourney` adds `.live`: scenes lie on top of each other and cross-fade through a shape per
   chapter. Stop positions are the same as in layer 2. `.settling` hides off-screen sections for the switching frame
   (CLS stays near 0.01).

- Progress is measured from the journey's own box. Content below it never changes the range.
- A chapter is still for 23% of a unit on each side of its stop; text and links are clickable there.
- `JOURNEY_TRACK` in `useJourney.ts` and the media query in `JourneyStage.vue` must stay identical.
- Playback is opt-in, 5.5 s per chapter. Wheel, touch, pointer, keys, focus, hovering a chapter's actions, a hidden
  tab, "Skip to studio" and route changes end it.
- Tabbing to a link in an off-screen chapter scrolls that chapter in. Focus is moved by script only by "Skip to studio".
- The canvas (`utils/journeyField.ts`) is decorative, capped at about 30 fps and DPR 1.6, and idle when the journey is
  off screen, the tab is hidden or the visitor pauses the effects. It also lights what the plates already show, placed
  in plate pixels like the cover image and fading around each stop: Origin's pulse (524, 455) and water below the
  horizon, Chista's window lights and star (546, 123), the wake of YariZan's painted plane, and Meepluna's ring, die and
  moon. Between stops, Origin's pulse flies to the centre of Dooma's board and Chista's window (590, 516) flares as the
  YariZan scene opens.

### Links between chapters (`utils/journeyTransit.ts`, `JourneyTransit.vue`)

| From, to                       | What moves                                                                                                                                                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| From, to (t)                   | What moves                                                                                                                                                                                                              |
| -----------------------------  | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------      |
| Origin to Dooma (0.08–0.47)    | The basalt fragment over the gate (cut-out, box 452,18 92×78) comes towards the viewer, gold on its edges and Dooma's blue around it, and becomes the board's first tile as that tile appears. The spark draws the grid |
| Dooma to Chista (1.06–1.70)    | The board's centre O lifts off, turns and flies to the star's centre (546, 123), where its light joins the sixteen crossings that settle on the star's corners                                                          |
| Chista to YariZan (2.03–2.40)  | A golden shard from the star's west point turns over like a page on its way down and becomes the lit window, out of which the book scene opens as a soft glow (a radial mask, no hard edge)                             |
| YariZan to Meepluna (3.08–4.0) | The red plane (cut-out, box 770,240 200×145) lifts off the page, banks round its curve in perspective with its wake behind it, and lands along the top card's edge (751.5, 618)–(985.7, 656.6)                          |
| Meepluna to Nova (4.23–4.86)   | The meeple (cut-out, box 248,231 401×466) stays while the table gives way to space, rises, turns a little and becomes the Meepluna world; the ring opens into the orbit around the emblem, with four links back         |
| Nova to the studio             | The last gold arc becomes the horizon line of the studio section; pinning ends before it                                                                                                                                |

Every position is a function of the scroll position, so scrolling back runs it backwards, and nothing travels at a
chapter's stop. No plate is warped, moved or given fake parallax, and nothing is ever visible twice: a cut-out travels only
while its place in the painting is covered, by a patch in the scene (the fragment and the plane), by hiding the board's own
piece (the O) or by the incoming scene (the meeple; Nova is opaque over the table before it moves). Cut-outs and patches are
made from the plates by `scripts/cutouts.mjs` through `import-assets` (box, colour key or traced outline, all recorded in the
manifest); a patch only smooths the surrounding paint into the hole. The cut-outs and the later patches are fetched on the
first scroll; an object is lifted only once its cut-out and its patch are decoded, decided outside its flight and held
during it, so a slow or failed file leaves the plate whole and the transition plays as light alone. Objects move by transform and opacity only, measured
during the scroll handler's single layout, and take no input. The shapes are aligned to pixel coordinates of the current
1672×941 plates; replacing a plate means re-running the cut-outs and updating the constants at the top of
`journeyTransit.ts` (E2E tests check the lit window and that no object is shown twice).

### Artwork still needed

The full brief for the illustrator (canvas sizes, safe areas, anchors, budgets) is kept with the design files outside Git.

Owner decisions (2026-12-21): the four original 1672×941 plates stay as they are, flat and unmodified. Phase 3.5 carries
one physical object between each pair of worlds, cut from the plate it belongs to, with a small patch where needed and
never two copies on screen. The layers below remain optional for later.

The plates are flattened concept art, so only the shapes above move on their own. Real depth needs the layers below, each
bottom-centre anchored on the same 3344×1882 canvas, with the area behind a removed object painted in.

| Scene    | Layers (WebP or AVIF, sRGB)                                                                        | Alpha              | Anchor and crop                                                             | Intended motion                         |
| -------- | -------------------------------------------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------- | --------------------------------------- |
| All      | Portrait version 1440×1800 (4:5) for phones, where the plate fills the upper 58% of the screen     | no                 | Subject centred, clear of the header (top 12%) and the orbit (right 20%)    | none                                    |
| Origin   | Spark and glow, reflection, haze                                                                   | yes, glow additive | Spark centre; reflection mirrored on the horizon                            | Glow breathes, haze drifts a few pixels |
| Dooma    | Board without pieces, each piece separately, light edge                                            | yes                | Grid corners as coordinates                                                 | Pieces settle one by one                |
| Chista   | Sky, star, dome, city front, window lights                                                         | yes                | Star centre (546, 124) and window (566–614, 445–586) in current coordinates | Three depths, windows light in turn     |
| YariZan  | Book, pop-up mountains, trees and clouds, **page without the printed plane**, plane seen from side | yes                | Plane nose direction and start point (866, 312)                             | Pop-ups rise, the plane leaves the page |
| Meepluna | Table, ring of light, cards, dice and pieces, moon                                                 | yes, ring additive | Ring ellipse centre (441, 455), radii 281 × 74, turned 20.5°                | Cards slide, ring lifts off             |
| Nova     | Emblem without background (vector), four planets at 1024                                           | yes                | Square, centred                                                             | Planets orbit, emblem stays still       |

## No-JS, phones and failure fallback

Only above-the-fold intro elements carry `[data-intro]`. On screens ≥ 768 px with motion allowed, CSS
(`main.css`) holds them at `opacity: 0` until `useMotion` adds `html.motion-ready` and GSAP takes over.
A CSS animation with a 3 s delay reveals them anyway if GSAP never arrives (blocked bundle, error, slow
device); `<noscript>` cancels the hold entirely. Phones and reduced-motion users never have anything held,
so first paint and LCP do not wait for JavaScript; components skip their entrance tweens there
(`intro === false`) and keep only scroll-driven reveals. No render-blocking script is involved.

GSAP's lag smoothing is off (`useMotion.ts`): a 0.9 s entrance ends 0.9 s after it began however few frames a busy device
draws. With it on, every frame more than 0.5 s late advanced the entrance by only 33 ms.

## Choreography

| Section            | Mechanism                                                                                                                              | Rule                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Journey            | cross-fade with one clip shape per chapter (a soft mask for YariZan); Dooma board: tilt, tiles, pieces (`bounce.out`), then tilts away | Scroll position, reversible |
| Links              | spark, crossings, window, wake, ring (see above)                                                                                       | Scroll position, reversible |
| Footer orbit       | CSS scroll-driven `clip-path`; complete line where that is not supported                                                               | Scroll position             |
| Menu               | glass fades in, items rise one after another (CSS)                                                                                     | When opened                 |
| Inner pages        | `useReveal`: heading and art fade and rise by a few pixels                                                                             | Once                        |
| Micro-interactions | nav underline origin follows reading direction; CTA rule contracts and arrow nudges; menu bars morph                                   | CSS transitions             |
| Page transitions   | CSS opacity/translate (`page` transition, out-in)                                                                                      | Disabled by reduced motion  |

Animated properties are transforms, opacity, clip-path and one mask only; images have intrinsic sizes, so motion
causes no layout shift.
