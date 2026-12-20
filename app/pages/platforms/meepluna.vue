<script setup lang="ts">
import { games } from '~/content/games'
import { products } from '~/content/products'

// A platform, not a game: it lives outside /games/ and is described by the product registry. The external site is
// linked only when products.ts marks it as live.
const { t, link, locale } = useLocale()
const product = products.meepluna
const root = ref<HTMLElement | null>(null)
const meeple =
  'M32 0c8 0 12 6 10 13 10 3 22 6 22 11 0 4-5 6-12 6 2 8 8 14 10 22H40c-1-6-4-10-8-10s-7 4-8 10H2c2-8 8-14 10-22C5 30 0 28 0 24c0-5 12-8 22-11C20 6 24 0 32 0z'
useReveal(root)
useSeo(() => ({
  title: t.value.seo.meepluna.title,
  description: t.value.seo.meepluna.description,
  path: '/platforms/meepluna/',
  image: '/media/og/meepluna.jpg',
}))
</script>

<template>
  <article ref="root" class="surface w-meepluna">
    <header class="hero">
      <ProductArt product="meepluna" eager class="art" />
      <div class="wrap">
        <div class="copy">
          <img class="mark" src="/media/meepluna/horizontal.svg" alt="" data-intro />
          <h1 class="h-page" data-intro>{{ t.platform.title }}</h1>
          <span class="status-chip" :class="product.lifecycle" data-intro>{{ t.status[product.lifecycle] }}</span>
          <p class="h-item" data-intro>{{ t.platform.tagline }}</p>
          <p class="lede" data-intro>{{ t.platform.lead }}</p>
          <NuxtLink :to="link('/#tabletop')" class="act" data-intro>{{ t.game.journey }}</NuxtLink>
        </div>
      </div>
    </header>

    <section v-for="(s, i) in t.platform.sections" :key="i" class="wrap kind" :class="{ flip: i % 2 }" :aria-labelledby="`kind-${i}`">
      <svg viewBox="0 0 420 260" aria-hidden="true">
        <!-- board games: tiles, a route and two meeples -->
        <template v-if="i === 0">
          <path
            class="thin"
            d="M120 40l40 23v46l-40 23-40-23V63zM200 40l40 23v46l-40 23-40-23V63zM280 40l40 23v46l-40 23-40-23V63zM160 109l40 23v46l-40 23-40-23v-46zM240 109l40 23v46l-40 23-40-23v-46z"
          />
          <path class="dash" d="M120 86L160 155L240 155L280 86" />
          <path class="meeple" transform="translate(88 50)" :d="meeple" />
          <path class="meeple alt" transform="translate(248 50)" :d="meeple" />
        </template>
        <!-- party games: people around a table, one role hidden -->
        <template v-else>
          <ellipse class="thin" cx="210" cy="140" rx="150" ry="70" />
          <circle
            v-for="[x, y] in [
              [60, 112],
              [130, 56],
              [290, 56],
              [360, 112],
              [140, 222],
            ]"
            :key="x"
            :cx="x"
            :cy="y"
            r="17"
          />
          <circle class="alt" cx="280" cy="222" r="17" />
          <path d="M184 118l26-8 12 40-26 8z" />
          <path class="alt" d="M222 116l27 3-5 42-27-3z" />
          <path class="dash" d="M78 112Q170 100 264 218" />
        </template>
      </svg>
      <div data-reveal>
        <h2 :id="`kind-${i}`" class="h-section">{{ s.title }}</h2>
        <p class="lede">{{ s.body }}</p>
      </div>
    </section>

    <section class="wrap band note" :aria-label="t.game.statusTitle">
      <p class="lede">{{ t.platform.note }}</p>
      <ProductActions :product="product" :name="t.platform.title" :only="['enter']" />
      <div class="links">
        <NuxtLink :to="link('/games/dooma/')" class="text-link">{{ t.game.next }}: {{ games.dooma.name[locale] }}</NuxtLink>
        <NuxtLink :to="link('/games/')" class="text-link">{{ t.game.all }}</NuxtLink>
      </div>
    </section>
  </article>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
.art {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.art :deep(img) {
  object-position: left center;
}
.art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 72%, var(--bg)), linear-gradient(90deg, transparent 45%, var(--bg) 78%);
}
.hero .wrap {
  display: flex;
  align-items: center;
  min-height: min(calc(100svh - var(--header-h)), 860px);
  padding-block: 56px;
  direction: ltr; /* the empty side of the plate is physical, so the text column is too */
}
.copy {
  display: grid;
  gap: 16px;
  justify-items: start;
  width: min(40%, 600px);
  margin-left: 59%;
}
html[dir='rtl'] .copy {
  direction: rtl;
}
.mark {
  width: 190px;
  aspect-ratio: 4.4;
  object-fit: contain;
}
.kind {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(32px, 7vw, 130px);
  align-items: center;
  padding-block: clamp(48px, 6vw, 100px);
}
.flip svg {
  order: 1;
}
.kind > div {
  display: grid;
  gap: 18px;
}
svg {
  width: 100%;
  max-width: 620px;
}
svg * {
  fill: none;
  stroke: var(--tone);
  stroke-width: 2.4;
  stroke-linejoin: round;
}
svg .thin {
  stroke-width: 1.4;
  stroke-opacity: 0.5;
}
svg .dash {
  stroke: #ffce87;
  stroke-dasharray: 2 9;
  stroke-linecap: round;
}
svg .meeple {
  fill: var(--tone);
}
svg .alt {
  fill: #ffce87;
  stroke: #ffce87;
}
.note {
  display: grid;
  gap: 24px;
  justify-items: start;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 32px;
}
@media (max-width: 900px) {
  .hero .wrap {
    display: block;
    min-height: 0;
    padding-block: 0 40px;
  }
  .art {
    position: relative;
    height: 78vw;
    mask-image: linear-gradient(#000 70%, transparent);
  }
  .art::after {
    display: none;
  }
  .copy {
    width: auto;
    margin: 8px 0 0;
  }
  .kind {
    grid-template-columns: 1fr;
  }
  .flip svg {
    order: 0;
  }
}
</style>
