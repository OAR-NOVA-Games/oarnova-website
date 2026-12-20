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
  `app/router.options.ts` stops Nuxt from jumping to the URL's hash after a refresh. Back and refresh keep the place.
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
- Tabbing to a link in an off-screen chapter scrolls that chapter in. Focus is never moved by script.
- The canvas (`utils/journeyField.ts`) is decorative, capped at about 30 fps and DPR 1.6, and idle when the journey is
  off screen or the tab is hidden.
- **Provisional (Phase 1):** Origin, Chista, YariZan and Meepluna are flat plates with a reveal. Only Dooma's board has
  its own scroll timeline.

## No-JS, phones and failure fallback

Only above-the-fold intro elements carry `[data-intro]`. On screens ≥ 768 px with motion allowed, CSS
(`main.css`) holds them at `opacity: 0` until `useMotion` adds `html.motion-ready` and GSAP takes over.
A CSS animation with a 3 s delay reveals them anyway if GSAP never arrives (blocked bundle, error, slow
device); `<noscript>` cancels the hold entirely. Phones and reduced-motion users never have anything held,
so first paint and LCP do not wait for JavaScript; components skip their entrance tweens there
(`intro === false`) and keep only scroll-driven reveals. No render-blocking script is involved.

## Choreography

| Section            | Mechanism                                                                                                                               | Rule                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Journey            | cross-fade with one clip shape per chapter; Dooma board: tilt, tiles, pieces (`bounce.out`), then tilts away                            | Scroll position, reversible |
| Belief             | lines rise, underline under the key word drawn last                                                                                     | Once                        |
| Contact            | lines rise                                                                                                                              | Once                        |
| Inner pages        | masked title rise + fades; games index rows wipe in; detail art clip reveal + parallax; step list slides from reading start (RTL aware) | Once                        |
| Micro-interactions | nav underline origin follows reading direction; CTA rule contracts and arrow nudges; menu bars morph                                    | CSS transitions             |
| Page transitions   | CSS opacity/translate (`page` transition, out-in)                                                                                       | Disabled by reduced motion  |

Animated properties are transforms, opacity and clip-path only; images have intrinsic sizes, so motion
causes no layout shift.
