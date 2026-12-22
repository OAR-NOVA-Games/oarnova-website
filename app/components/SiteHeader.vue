<script setup lang="ts">
const { t, link, switchPath, other } = useLocale()
const route = useRoute()
const journeyHash = useJourneyHash()
const home = computed(() => basePath(route.path) === '/' && !route.meta.notFound)
// On the homepage the language switch keeps the chapter on screen.
const switchTo = computed(() => switchPath.value + (home.value ? journeyHash.value : ''))
// The router ignores a link to the page it is already on: bring the visitor back to Origin.
const toOrigin = () => home.value && window.scrollTo({ top: 0 })

// Over the journey the bar floats as glass and takes the light of the world on screen; after Nova, and on every other
// page, it is the compact editorial bar.
const cinema = computed(() => home.value && journeyHash.value !== '#studio')
const world = computed(() => {
  if (cinema.value) return journeyHash.value.slice(1)
  const path = basePath(route.path)
  return path.startsWith('/platforms/') ? 'tabletop' : (/^\/games\/(\w+)/.exec(path)?.[1] ?? '')
})

const open = ref(false)
const button = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)

const { cards } = useNews()
const items = computed(() => [
  { to: link('/games/'), label: t.value.nav.games, base: '/games/' },
  { to: link('/platforms/meepluna/'), label: t.value.nav.tabletop, base: '/platforms/meepluna/' },
  { to: link('/about/'), label: t.value.nav.about, base: '/about/' },
  // News appears with the first story.
  ...(cards.length ? [{ to: link('/news/'), label: t.value.nav.news, base: '/news/' }] : []),
  { to: link('/contact/'), label: t.value.nav.contact, base: '/contact/' },
])
const current = (base: string) => basePath(route.path).startsWith(base)

async function toggle(next = !open.value) {
  open.value = next
  if (next) {
    await nextTick()
    panel.value?.querySelector<HTMLElement>('a')?.focus()
  } else {
    button.value?.focus()
  }
}

function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') toggle(false)
  // Keep Tab inside the open menu (button + panel links).
  if (e.key === 'Tab' && panel.value && button.value) {
    const nodes = [button.value, ...panel.value.querySelectorAll<HTMLElement>('a')]
    const i = nodes.indexOf(document.activeElement as HTMLElement)
    const next = e.shiftKey ? (i <= 0 ? nodes.length - 1 : i - 1) : (i + 1) % nodes.length
    e.preventDefault()
    nodes[next]?.focus()
  }
}

// Choosing the page already on screen changes no route, so the watch below would never close the menu. A modified click
// (new tab or window) leaves it open.
function onPanelClick(e: MouseEvent) {
  const a = (e.target as Element).closest('a')
  if (a && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && a.pathname === route.path) toggle(false)
}

watch(
  () => route.fullPath,
  () => (open.value = false),
)
watch(open, (v) => import.meta.client && document.documentElement.classList.toggle('menu-open', v))
// Turning the device can bring the full navigation back; the menu must not stay open behind it.
const onResize = () => open.value && !button.value?.offsetParent && (open.value = false)
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  document.documentElement.classList.remove('menu-open')
})
</script>

<template>
  <header class="header" :class="[{ open, cinema }, world && `at-${world}`]">
    <div class="shell" aria-hidden="true" />

    <div id="mobile-menu" ref="panel" class="panel" :hidden="!open" @click="onPanelClick">
      <svg class="sky" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <ellipse cx="330" cy="700" rx="300" ry="170" transform="rotate(-24 330 700)" />
        <ellipse cx="330" cy="700" rx="430" ry="260" transform="rotate(-24 330 700)" />
        <circle cx="62" cy="742" r="3.5" />
      </svg>
      <nav :aria-label="t.menu">
        <NuxtLink
          v-for="(item, i) in items"
          :key="item.base"
          :to="item.to"
          class="panel-link rise"
          :style="{ '--i': i }"
          :aria-current="current(item.base) ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <div class="panel-foot rise" :style="{ '--i': items.length }">
        <p class="meta">{{ t.spark }}</p>
        <NuxtLink :to="switchTo" class="act lang-big" :hreflang="other" :lang="other" :title="t.switchLabel">{{ t.switchTo }}</NuxtLink>
      </div>
    </div>

    <div class="row">
      <NuxtLink :to="link('/')" class="identity" @click="toOrigin">
        <img src="/media/studio/oar-nova-logo-192.webp" width="192" height="192" alt="" class="mark" />
        <span class="word" lang="en">
          <b>OAR NOVA</b>
          <span>Games Studio</span>
        </span>
      </NuxtLink>

      <nav class="nav" :aria-label="t.navLabel">
        <NuxtLink
          v-for="item in items"
          :key="item.base"
          :to="item.to"
          class="nav-link"
          :class="{ contact: item.base === '/contact/' }"
          :aria-current="current(item.base) ? 'page' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="tools">
        <NuxtLink v-show="!open" :to="switchTo" class="lang" :hreflang="other" :lang="other" :title="t.switchLabel">
          {{ t.switchTo }}
        </NuxtLink>
        <button
          ref="button"
          type="button"
          class="menu-btn"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? t.menuClose : t.menuOpen"
          @click="toggle()"
        >
          <span class="bars" aria-hidden="true"><i /><i /></span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* The box in the page never changes size: only the shell behind it and the row inside it move. */
.header {
  --accent: var(--color-gold);
  position: sticky;
  top: 0;
  z-index: 40;
  height: var(--header-h);
  pointer-events: none;
  transition: color 0.4s;
}
.at-dooma {
  --accent: var(--color-dooma-edge);
}
.at-chista {
  --accent: var(--color-chista-gold);
}
.at-yarizan {
  --accent: #ffbe6b;
}
.at-tabletop {
  --accent: var(--color-luna-tone);
}

/* Editorial: edge to edge, compact, opaque. */
.shell {
  position: absolute;
  inset: 0;
  z-index: -2;
  border: 1px solid transparent;
  border-bottom-color: color-mix(in srgb, var(--accent) 26%, transparent);
  background: rgb(7 11 18 / 0.97);
  pointer-events: auto;
  transition:
    inset 0.5s var(--ease-out-expo),
    border-radius 0.5s var(--ease-out-expo),
    border-color 0.6s,
    background-color 0.5s,
    box-shadow 0.5s;
}
/* Cinematic: a floating pane. A reflection runs along the top edge, the rim takes the world's light. */
.cinema .shell {
  inset: var(--float) calc(var(--gutter) * 0.4) calc(var(--float) * -1 - 4px);
  border-radius: 20px;
  border-color: color-mix(in srgb, var(--accent) 48%, transparent);
  background-image: linear-gradient(100deg, rgb(255 255 255 / 0.09), transparent 22% 80%, rgb(255 255 255 / 0.05));
  background-color: rgb(7 12 22 / 0.95);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.16),
    0 10px 30px rgb(0 0 0 / 0.28);
}
.cinema.at-chista .shell {
  border-color: #6f8fd6a6; /* midnight blue rim, gold details */
}
/* At rest the pane is clear glass: the world stays in view through it. Only behind the words does a soft lens dim
   what is underneath (feathered at every edge), so they keep AA contrast over the brightest part of every plate
   (see header.spec.ts). Pointing at the bar, or reaching it with the keyboard, makes the whole pane solid. */
@supports (backdrop-filter: blur(1px)) {
  .cinema .shell {
    background-color: rgb(7 12 22 / 0.06);
    backdrop-filter: blur(1.5px) saturate(1.2);
  }
  .cinema .row {
    overflow-x: clip; /* the lens at the edge never widens the page */
  }
  .cinema .row > :is(.identity, .nav, .tools) {
    position: relative;
  }
  .cinema .row > :is(.identity, .nav, .tools)::before {
    content: '';
    position: absolute;
    inset: -12px -48px; /* the feather lies outside the words */
    z-index: -1;
    /* A tint, not a backdrop filter: inside the moving row, Firefox and Safari would have nothing behind it to filter. */
    background: var(--lens, rgb(5 9 18 / 0.6));
    mask:
      linear-gradient(
        90deg,
        transparent,
        rgb(0 0 0 / 0.35) 16px,
        rgb(0 0 0 / 0.8) 32px,
        #000 48px calc(100% - 48px),
        rgb(0 0 0 / 0.8) calc(100% - 32px),
        rgb(0 0 0 / 0.35) calc(100% - 16px),
        transparent
      ),
      linear-gradient(transparent, rgb(0 0 0 / 0.6) 6px, #000 12px calc(100% - 12px), rgb(0 0 0 / 0.6) calc(100% - 6px), transparent);
    mask-composite: intersect;
    pointer-events: none;
    transition: opacity 0.5s;
  }
  /* The brightest lights behind white words: Chista's gold star, the moon over the table. */
  .cinema.at-chista {
    --lens: rgb(5 9 18 / 0.72);
  }
  .cinema.at-tabletop {
    --lens: rgb(5 9 18 / 0.82);
  }
  /* YariZan is warm paper: at rest the words turn to ink over a lens of frosted paper. */
  .cinema.at-yarizan:not(:hover, :focus-within, .open) {
    --lens: rgb(255 246 230 / 0.62);
    --accent: #a8541c;
    color: #2a170b;
    & .word span {
      color: #4a3020;
    }
    & .mark {
      filter: brightness(0.18) sepia(0.6);
    }
  }
  .cinema:is(:hover, :focus-within) .shell {
    background-color: rgb(7 12 22 / 0.96);
    backdrop-filter: blur(14px) saturate(1.5);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.2),
      0 14px 40px rgb(0 0 0 / 0.4);
  }
  .cinema.at-yarizan:is(:hover, :focus-within) .shell {
    background-color: rgb(20 12 8 / 0.96);
  }
  .cinema:is(:hover, :focus-within) .row > *::before {
    opacity: 0;
  }
}
.row {
  height: 100%;
  display: flex;
  align-items: center;
  gap: clamp(16px, 2vw, 32px);
  padding-inline: var(--gutter);
  transition: transform 0.5s var(--ease-out-expo);
}
.cinema .row {
  transform: translateY(calc(var(--float) + 2px));
}
.row > * {
  pointer-events: auto;
}
.identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  margin-inline-end: auto;
}
.mark {
  width: 44px;
  height: 44px;
  transition: filter 0.4s;
}
.word {
  display: flex;
  flex-direction: column;
  line-height: 1;
  direction: ltr;
  white-space: nowrap;
}
.word b {
  font-stretch: 78%;
  font-weight: 800;
  font-size: 16px;
  letter-spacing: 0.06em;
}
.word span {
  margin-top: 5px;
  font-size: 12px;
  color: #d6dae2;
}
/* Smallest phones: keep the wordmark on one line; the mark carries the rest. */
@media (max-width: 359px) {
  .word span {
    display: none;
  }
  .word b {
    font-size: 14px;
  }
}
.nav {
  display: flex;
  align-items: center;
  gap: clamp(18px, 2.3vw, 38px);
}
.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}
/* A piece of orbit under the word; on the current page it carries the spark. */
.nav-link:not(.contact)::before {
  content: '';
  position: absolute;
  inset: auto 0 7px;
  height: 1.5px;
  border-radius: 1px;
  background: linear-gradient(90deg, transparent, var(--accent) 30% 70%, transparent);
  scale: 0 1;
  transition: scale 0.4s var(--ease-out-expo);
}
.nav-link:not(.contact):is(:hover, :focus-visible, [aria-current='page'])::before {
  scale: 1 1;
}
.nav-link[aria-current='page']:not(.contact)::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 5px;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 10px 1px color-mix(in srgb, var(--accent) 55%, transparent);
}
.contact {
  padding-inline: 20px;
  border: 1px solid color-mix(in srgb, var(--accent) 65%, transparent);
  border-radius: 24px;
  transition:
    color 0.3s,
    background-color 0.3s,
    border-color 0.6s;
}
.contact[aria-current='page'] {
  border-color: var(--accent);
  color: var(--accent);
}
.contact:hover {
  background: var(--accent);
  color: var(--color-ink);
}
.tools {
  display: flex;
  align-items: center;
  gap: 8px;
}
/* Same width in both languages, so the bar does not move when the language changes. */
.lang {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 80px;
  min-height: 44px;
  font-size: 15px;
  font-weight: 600;
  transition: color 0.25s;
}
/* English pages show «فارسی» in a system Persian face: loading the 46 KB Vazirmatn subset
   for five letters would compete with the hero font on every English first visit. */
:is(.lang, .lang-big)[lang='fa'] {
  font-family: Tahoma, 'Segoe UI', system-ui, sans-serif;
}
:is(.lang, .lang-big)[lang='en'] {
  font-family: var(--font-sans);
}
.lang:hover {
  color: var(--accent);
}
.menu-btn {
  display: none;
  width: 46px;
  height: 46px;
  border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}
.bars {
  display: grid;
  gap: 7px;
  width: 20px;
  margin: auto;
}
.bars i {
  display: block;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.45s var(--ease-out-expo);
}
.open .bars i:first-child {
  transform: translateY(4.25px) rotate(45deg);
}
.open .bars i:last-child {
  transform: translateY(-4.25px) rotate(-45deg);
}

/* ---------- Menu: the whole screen becomes the glass ---------- */
.open .shell {
  visibility: hidden;
  transition: none;
}
.panel {
  position: fixed;
  inset: 0;
  z-index: -1;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  padding: calc(var(--header-h) + 34px) var(--gutter) max(28px, env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
  pointer-events: auto;
  background: radial-gradient(ellipse 120% 60% at 80% 100%, rgb(236 192 122 / 0.16), transparent 70%), rgb(5 8 15 / 0.97);
}
@supports (backdrop-filter: blur(1px)) {
  .panel {
    background: radial-gradient(ellipse 120% 60% at 80% 100%, rgb(236 192 122 / 0.16), transparent 70%), rgb(5 8 15 / 0.8);
    backdrop-filter: blur(22px) saturate(1.3);
  }
}
.panel[hidden] {
  display: none;
}
.sky {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  fill: none;
  stroke: #ecc07a38;
}
.sky circle {
  fill: #ffe0a9;
  stroke: #ffe0a933;
  stroke-width: 9;
}
.panel-link {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 60px;
  padding-block: 8px;
  border-bottom: 1px solid rgb(255 255 255 / 0.1);
  font-size: clamp(27px, 8vw, 40px);
  font-weight: 750;
  font-stretch: 80%;
  line-height: 1.25;
}
html[lang='fa'] .panel-link {
  font-size: clamp(24px, 7vw, 36px);
  line-height: 1.6;
}
.panel-link[aria-current='page'] {
  color: var(--color-gold);
}
.panel-link[aria-current='page']::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
.panel-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.lang-big {
  align-items: center;
  min-width: 116px;
}
@media (prefers-reduced-motion: no-preference) {
  .panel:not([hidden]) {
    animation: veil 0.35s ease-out;
  }
  .rise {
    animation: rise 0.6s var(--ease-out-expo) calc(0.06s + var(--i) * 0.05s) both;
  }
}
@keyframes veil {
  from {
    opacity: 0;
  }
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
}

@media (max-width: 899px) {
  .nav {
    display: none;
  }
  .menu-btn {
    display: block;
  }
}
@media (max-width: 767px) {
  .mark {
    width: 40px;
    height: 40px;
  }
}
@media (prefers-reduced-transparency: reduce) {
  .header .shell,
  .header .panel {
    background: var(--color-ink);
    backdrop-filter: none;
  }
  .header .row > *::before {
    display: none;
  }
  .header.at-yarizan {
    --accent: #ffbe6b;
    color: inherit;
    & .word span {
      color: #d6dae2;
    }
    & .mark {
      filter: none;
    }
  }
}
/* Short landscape screens keep their height for the content. */
@media (max-height: 480px) {
  .header:not(.open) {
    position: relative;
  }
}
</style>

<style>
html.menu-open {
  overflow: hidden;
}
</style>
