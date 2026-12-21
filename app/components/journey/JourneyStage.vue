<script setup lang="ts">
import { games } from '~/content/games'
import { products, type ProductKey } from '~/content/products'

// Six cinematic stops. Server-rendered as ordinary sections; CSS gives each one a sticky scene on a scroll track, and
// useJourney adds the cross-fades. Reduced motion, short screens and browsers without JavaScript keep plain sections.
const { t, link, locale } = useLocale()
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)

const product = (key: Exclude<ProductKey, 'meepluna'>) => ({
  product: products[key],
  label: t.value.status[products[key].lifecycle],
  title: games[key].name[locale.value],
  lead: t.value.home.chapters[key].tagline,
  body: t.value.home.chapters[key].body,
})
const chapters = computed(() => {
  const h = t.value.home
  return [
    { id: 'origin', name: h.journey.origin, label: t.value.footer.rights, title: h.heroLabel, lead: t.value.spark, body: h.lead, product: null },
    { id: 'dooma', name: games.dooma.name[locale.value], ...product('dooma') },
    { id: 'chista', name: games.chista.name[locale.value], ...product('chista') },
    { id: 'yarizan', name: games.yarizan.name[locale.value], ...product('yarizan') },
    {
      id: 'tabletop',
      name: h.meepluna.name,
      label: t.value.status[products.meepluna.lifecycle],
      title: h.meepluna.name,
      lead: h.meepluna.tagline,
      body: h.meepluna.body,
      product: products.meepluna,
    },
    { id: 'nova', name: h.journey.nova, label: '', title: h.journey.novaTitle, lead: h.journey.novaLead, body: '', product: null },
  ]
})
const art: Record<string, string> = { origin: 'origin', chista: 'chista', yarizan: 'yarizan', tabletop: 'meepluna' }
// The plate without a lifted object, covering only its place while it travels (placed by utils/journeyTransit.ts).
const patches: Record<string, { name: string; width: number; height: number }> = {
  origin: { name: 'fragment', width: 92, height: 78 },
  yarizan: { name: 'plane', width: 200, height: 145 },
}
const srcset = (a: string) => `/media/journey/${a}-960.webp 960w, /media/journey/${a}-1672.webp 1672w`
// The plate covers a 16:9 box taller than the phone's width, so its width follows the height there.
const sizes = '(max-aspect-ratio: 6/5) 98vh, 100vw'

useHead({
  link: [{ key: 'journey-art', rel: 'preload', as: 'image', fetchpriority: 'high', imagesrcset: srcset('origin'), imagesizes: sizes }],
})

const { current, progress, live, settling, playing, still, atEnd, play } = useJourney(
  root,
  canvas,
  chapters.value.map((c) => c.id),
)
const playLabel = computed(() => t.value.home.journey[playing.value ? 'stop' : atEnd.value ? 'replay' : 'play'])
</script>

<template>
  <div ref="root" class="journey" :class="{ live, settling, still }">
    <div class="overlay">
      <div class="hud">
        <canvas v-show="live && !still" ref="canvas" class="field" aria-hidden="true" />
        <JourneyTransit />
        <div class="bar">
          <a href="#studio" class="pill skip-studio">{{ t.home.journey.skip }}</a>
          <template v-if="live">
            <button type="button" class="pill play" data-play @click="play">
              {{ playLabel }} <span aria-hidden="true">{{ playing ? 'Ⅱ' : '▶' }}</span>
            </button>
            <span class="end">
              <button type="button" class="pill effects" :aria-label="still ? t.home.journey.move : t.home.journey.still" @click="still = !still">
                <span aria-hidden="true">{{ still ? '▷' : 'Ⅱ' }}</span>
              </button>
            </span>
          </template>
        </div>
        <JourneyOrbit :items="chapters" :current="current" :progress="progress" :class="{ light: current === 3 }" />
      </div>
    </div>

    <section
      v-for="(c, i) in chapters"
      :id="c.id"
      :key="c.id"
      class="chapter"
      :class="[`c-${c.id}`, { current: i === current }]"
      :style="{ '--i': i }"
      :aria-labelledby="`${c.id}-title`"
    >
      <!-- #work was the project index of the previous homepage; old links land on the first product. -->
      <i v-if="c.id === 'dooma'" id="work" class="alias" />
      <div class="scene">
        <img
          v-if="art[c.id]"
          class="art"
          :src="`/media/journey/${art[c.id]}-1672.webp`"
          :srcset="srcset(art[c.id]!)"
          :sizes="sizes"
          width="1672"
          height="941"
          alt=""
          :loading="i ? 'lazy' : 'eager'"
          :fetchpriority="i ? undefined : 'high'"
          decoding="async"
        />
        <JourneyBoard v-else-if="c.id === 'dooma'" />
        <div v-else class="orrery">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <ellipse class="outer" cx="50" cy="50" rx="39" ry="35.5" />
            <ellipse class="inner" cx="50" cy="50" rx="25" ry="25" />
          </svg>
          <img class="mark" src="/media/studio/oar-nova-logo-512.webp" width="512" height="512" alt="" loading="lazy" decoding="async" />
          <NuxtLink v-for="p in chapters.slice(1, 5)" :key="p.id" :to="`${link('/')}#${p.id}`" class="planet" :class="`p-${p.id}`">
            <img :src="`/media/journey/planet-${p.product!.key}.webp`" width="512" height="512" alt="" loading="lazy" decoding="async" />
            <span>{{ p.name }}</span>
          </NuxtLink>
        </div>

        <img
          v-if="patches[c.id]"
          class="patch"
          :data-lift="patches[c.id]!.name"
          :src="`/media/journey/patch-${patches[c.id]!.name}.webp`"
          :width="patches[c.id]!.width"
          :height="patches[c.id]!.height"
          alt=""
          loading="lazy"
          decoding="async"
        />
        <div class="text">
          <p v-if="c.label" class="meta label">{{ c.label }}</p>
          <component :is="i ? 'h2' : 'h1'" :id="`${c.id}-title`" class="display title">{{ c.title }}</component>
          <p class="lead">{{ c.lead }}</p>
          <p v-if="c.body" class="body">{{ c.body }}</p>
          <ProductActions v-if="c.product" :product="c.product" :name="c.title" />
          <div v-else class="actions">
            <a v-if="i" href="#studio" class="act primary">{{ t.home.journey.meet }}</a>
            <NuxtLink :to="link('/games/')" class="act" :class="{ primary: !i }">{{ t.home.explore }}</NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.journey {
  position: relative;
  margin-top: calc(-1 * var(--header-h));
  background: #020404;
  color: #fff;
}

/* ---------- Plain sections (default: reduced motion, no JavaScript, short screens) ---------- */
.chapter {
  position: relative;
  --base: #071416;
  --tone: #ffce83;
  --on-tone: #14100a;
}
.c-dooma {
  --base: #020917;
  --tone: #80d7ff;
}
.c-chista {
  --base: #020617;
  --tone: #ffd581;
}
.c-yarizan {
  --base: #e0c4a5;
  --tone: #6d3013;
  --on-tone: #fff;
  color: #302116;
}
.c-tabletop {
  --base: #0b0418;
  --tone: #d6b6ff;
}
.c-nova {
  --base: #03060f;
}
.scene {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100svh;
  display: flex;
  align-items: center;
  background: var(--base);
}
.c-dooma .scene {
  background: radial-gradient(ellipse at 30% 47%, #104779, #041629 42%, #010610 73%);
}
.c-nova .scene {
  background: radial-gradient(ellipse at 32% 50%, #23223e 0, #091526 29%, #03060f 63%);
}
.art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 32% center;
}
.patch {
  position: absolute;
  left: 0;
  top: 0;
  max-width: none;
  transform-origin: 0 0;
  visibility: hidden;
}
/* The text side is always the physical right, next to the orbit. */
.scene::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 50%, var(--base) 73%);
  pointer-events: none;
}
.text {
  position: relative;
  z-index: 1;
  width: 29%;
  margin: 0 11% 0 60%; /* physical sides: the same column in both directions */
  padding-block: calc(var(--header-h) + var(--float) + 20px) 88px;
}
.label {
  color: var(--tone);
}
.title {
  margin-top: 18px;
  font-size: clamp(52px, 6.2vw, 132px);
  line-height: 0.9;
  overflow-wrap: break-word;
}
html[lang='fa'] .title {
  font-size: clamp(40px, 4.6vw, 100px);
  line-height: 1.35;
}
.lead {
  margin-top: 18px;
  font-size: clamp(18px, 1.6vw, 28px);
  line-height: 1.4;
}
html[lang='fa'] .lead {
  line-height: 1.8;
}
.body {
  margin-top: 12px;
  opacity: 0.86;
  font-size: clamp(15px, 1.1vw, 18px);
  line-height: 1.6;
}
html[lang='fa'] .body {
  line-height: 1.9;
}
.text :deep(.actions) {
  margin-top: 26px;
}
.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 20px;
  border: 1px solid #c0dcff66;
  border-radius: 32px;
  background: #08121d;
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 650;
  line-height: 1.3;
  cursor: pointer;
  pointer-events: auto;
  transition: background-color 0.25s;
}

.orrery {
  position: absolute;
  z-index: 1;
  left: 31%;
  top: 52%;
  width: min(54vw, 78vh);
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
}
.orrery svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.orrery ellipse {
  fill: none;
  stroke: #ffe0a96b;
  stroke-width: 0.15;
}
.mark,
.planet {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
}
.mark {
  width: 26%;
}
.planet {
  width: 25%;
  border-radius: 50%;
}
.planet img {
  transition: transform 0.25s;
}
.planet:is(:hover, :focus-visible) img {
  transform: scale(1.1);
}
.planet span {
  position: absolute;
  top: 88%;
  left: 50%;
  translate: -50% 0;
  padding: 2px 12px;
  border-radius: 14px;
  background: #060a14d9;
  font-size: 14px;
  font-weight: 650;
  white-space: nowrap;
}
.p-dooma {
  left: 11%;
}
.p-chista {
  top: 14.5%;
}
.p-yarizan {
  left: 89%;
}
/* Saturn's ring leaves more empty space under this one. */
.p-tabletop span {
  top: 76%;
}
.p-tabletop {
  width: 33%;
  top: 85.5%;
}

/* ---------- Overlay: orbit, controls, ambient light ---------- */
.overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}
.hud {
  position: sticky;
  top: 0;
  height: 100svh;
}
.field {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.light {
  color: #6d3013;
  --line: #6d3013;
}
.bar {
  position: absolute;
  z-index: 1;
  inset: auto 5.5% 24px 5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  direction: ltr;
}
.pill:hover {
  background: #1a2a3c;
}
.play {
  background: #ffdf9f;
  border-color: #ffdf9f;
  color: #131011;
}
.play:hover {
  background: #ffe9bd;
}
html[lang='fa'] .pill {
  direction: rtl;
}
.end {
  display: flex;
  align-items: center;
  gap: 12px;
}
.effects {
  width: 44px;
  padding: 0;
}
/* Without the live stage there is nothing to play: the skip link shows when focused. */
.journey:not(.live) .skip-studio:not(:focus) {
  opacity: 0;
  pointer-events: none;
}

/* ---------- Scroll track. Same condition as JOURNEY_TRACK in useJourney.ts ---------- */
@media (prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled) {
  /* 150svh of scrolling per chapter. Chapter i is on screen at i * 150svh in both states below, so anchors, refresh
     and the total height are right before JavaScript runs and stay right after it has. */
  .journey {
    --unit: 150svh;
    height: calc(5 * var(--unit) + 100svh);
  }
  .chapter {
    position: absolute;
    inset-inline: 0;
    top: calc(var(--i) * var(--unit));
    height: calc(var(--unit) + 100svh);
    scroll-margin-top: calc(-1 * var(--header-h) - 24px); /* cancels html { scroll-padding-top } */
  }
  .c-nova {
    height: 100svh;
  }
  .scene {
    position: sticky;
    top: 0;
    min-height: 0;
  }
  .scene,
  .hud {
    height: 100dvh; /* follows the collapsing phone toolbar; the track itself stays in svh */
  }
  /* Live: each section also starts one unit early, so its scene lies ready on top of the previous one. */
  .live .chapter {
    pointer-events: none;
  }
  .live .chapter:not(.c-origin) {
    top: calc((var(--i) - 1) * var(--unit));
    height: calc(2 * var(--unit) + 100svh);
    scroll-margin-top: calc(-1 * var(--unit) - var(--header-h) - 24px);
  }
  .live .c-nova:not(.c-origin) {
    height: calc(var(--unit) + 100svh);
  }
  /* Only the chapter on screen takes input. Paint order stays the document order in both directions, so an incoming
     scene is always above the one it reveals; a z-index here would hide the reveal until the midpoint. */
  .live .current {
    pointer-events: auto;
  }
  .settling .chapter {
    visibility: hidden;
  }
  .settling .current .scene {
    visibility: visible;
  }
  .alias {
    position: absolute;
    top: 0;
    scroll-margin-top: inherit;
  }
}

/* ---------- Portrait: plate on top, text below, orbit keeps the right edge ---------- */
@media (max-aspect-ratio: 6/5) {
  .scene {
    align-items: flex-end;
  }
  .art {
    height: 58svh;
    object-position: 22% center;
    mask-image: linear-gradient(#000 70%, transparent);
  }
  .scene::after {
    background: linear-gradient(transparent 38%, var(--base) 58%);
  }
  .text {
    width: auto;
    margin: 46svh 78px 0 20px; /* margin, not padding: the worlds behind it must stay tappable */
    padding-block: 0 80px;
  }
  .title,
  html[lang='fa'] .title {
    margin-top: 8px;
    font-size: clamp(38px, 11.5vw, 84px);
  }
  html[lang='fa'] .title {
    font-size: clamp(32px, 9vw, 68px);
  }
  .lead {
    margin-top: 8px;
    font-size: clamp(16px, 4.2vw, 24px);
  }
  .body {
    display: none;
  }
  .text :deep(.actions) {
    margin-top: 14px;
    gap: 8px;
  }
  .text :deep(.act) {
    padding: 6px 16px;
    font-size: 14px;
  }
  .orrery {
    left: 42%;
    top: calc(var(--header-h) + 20svh);
    width: min(70vw, 37svh);
  }
  /* Playback has its own row: it never covers a scene, its text or the orbit. */
  .bar {
    inset: auto 0 0;
    min-height: 60px;
    padding: 8px 12px max(8px, env(safe-area-inset-bottom));
    background: #070b12;
    border-top: 1px solid #ecc07a40;
  }
  .journey:not(.live) .bar {
    background: none;
    border: 0;
  }
  .pill {
    padding-inline: 13px;
    font-size: 12.5px;
  }
  .effects {
    padding: 0;
  }
}
</style>
