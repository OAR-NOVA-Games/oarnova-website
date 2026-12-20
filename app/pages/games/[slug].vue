<script setup lang="ts">
import { gallery } from '#build/news-cards.mjs'
import { gameSlugs, games, type GameSlug } from '~/content/games'
import { organizations, products, type ProductKey } from '~/content/products'

definePageMeta({
  validate: (route) => gameSlugs.includes(route.params.slug as GameSlug),
})

const route = useRoute()
const { t, link, locale } = useLocale()
const { cards } = useNews()
// Fixed for the life of the page: another game is another page instance.
const slug = route.params.slug as GameSlug
const game = games[slug]
const product = products[slug]
const story = computed(() => t.value.game.stories[slug])
const related = cards.filter((s) => s.product === slug).slice(0, 3)
const order: ProductKey[] = ['dooma', 'chista', 'yarizan', 'meepluna']
const nextKey = order[(order.indexOf(slug) + 1) % order.length]!
const next = computed(() => ({
  to: link(products[nextKey].showcase!),
  name: nextKey === 'meepluna' ? t.value.home.meepluna.name : games[nextKey].name[locale.value],
  line: nextKey === 'meepluna' ? t.value.home.meepluna.tagline : t.value.home.chapters[nextKey].tagline,
}))
const grade = gallery['grade-1'] ?? []
const root = ref<HTMLElement | null>(null)
useReveal(root)

useSeo(() => ({
  title: t.value.seo.game[slug].title,
  description: t.value.seo.game[slug].description,
  path: `/games/${slug}/`,
  image: game.ogImage,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.name.en,
    alternateName: game.name.fa,
    url: game.url,
    inLanguage: 'fa',
    description: t.value.seo.game[slug].description,
    author: { '@type': 'Organization', ...organizations[product.operator] },
  },
}))
</script>

<template>
  <article ref="root" class="detail surface" :class="[slug, `w-${slug}`]">
    <header class="hero">
      <ProductArt :product="slug" eager class="art" sizes="(max-width: 900px) 130vw, 100vw" />
      <div class="wrap hero-inner">
        <div class="copy">
          <span class="status-chip" :class="game.status" data-intro>{{ t.status[game.status] }}</span>
          <h1 class="h-page name" data-intro>{{ game.name[locale] }}</h1>
          <p class="h-item" data-intro>{{ t.home.chapters[slug].tagline }}</p>
          <p class="lede" data-intro>{{ story.lead }}</p>
          <ProductActions :product="product" :name="game.name[locale]" :only="['get', 'download', 'website']" data-intro />
        </div>
      </div>
    </header>

    <section class="wrap facts-band" :aria-label="t.game.factsTitle">
      <dl class="facts">
        <div v-for="f in game.facts[locale]" :key="f.label">
          <dt class="meta">{{ f.label }}</dt>
          <dd>{{ f.value }}</dd>
        </div>
      </dl>
    </section>

    <section v-if="slug === 'dooma'" class="wrap band" aria-labelledby="how-title">
      <h2 id="how-title" class="h-section" data-reveal>{{ story.howLabel }}</h2>
      <ol class="moves">
        <li v-for="(s, i) in story.how" :key="i" data-reveal>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <path class="grid" d="M41 4v112M79 4v112M4 41h112M4 79h112" />
            <circle class="o" cx="22" cy="22" r="11" />
            <path class="x" d="M51 13l18 18m0-18l-18 18M13 89l18 18m0-18l-18 18" />
            <text v-if="i === 0" x="60" y="69" text-anchor="middle">{{ locale === 'fa' ? '؟' : '?' }}</text>
            <circle v-else class="o" :class="{ fresh: i === 1 }" cx="60" cy="60" r="11" />
            <template v-if="i === 2">
              <circle class="o fresh" cx="98" cy="98" r="11" />
              <path class="win" d="M10 10L110 110" />
            </template>
          </svg>
          <p class="h-item">{{ s }}</p>
        </li>
      </ol>
    </section>

    <section v-else-if="slug === 'chista'" class="question" aria-labelledby="how-title">
      <div class="wrap band">
        <p class="h-page ask" data-reveal>{{ t.game.question }}</p>
        <div data-reveal>
          <h2 id="how-title" class="h-item">{{ story.howLabel }}</h2>
          <ul class="asks">
            <li v-for="(s, i) in story.how" :key="i">{{ s }}</li>
          </ul>
        </div>
      </div>
    </section>

    <ChistaPromotions v-if="slug === 'chista'" />

    <template v-if="slug === 'yarizan'">
      <section class="wrap band grade" :class="{ pictured: grade.length }" aria-labelledby="grade-title">
        <div class="grade-text" data-reveal>
          <h2 id="grade-title" class="h-section">{{ t.game.yarizan.gradeTitle }}</h2>
          <p class="prose">{{ t.game.yarizan.gradeBody }}</p>
          <ul class="points">
            <li v-for="(s, i) in story.how" :key="i">{{ s }}</li>
          </ul>
          <a :href="product.store!.gradeOne" class="act" target="_blank" rel="noopener">
            <span
              >{{ t.game.yarizan.gradeLink }}<span class="sr-only"> ({{ t.opensNewTab }})</span> <span aria-hidden="true">↗</span></span
            >
            <small v-if="locale !== 'fa'">{{ t.home.persian.other }}</small>
          </a>
        </div>
        <ShotFigure v-for="s in grade" :key="s.src" :shot="s" data-reveal />
      </section>

      <section class="editions" aria-labelledby="editions-title">
        <div class="wrap band">
          <div class="head" data-reveal>
            <h2 id="editions-title" class="h-section">{{ t.game.yarizan.editionsTitle }}</h2>
            <p class="prose">{{ t.game.yarizan.editionsBody }}</p>
          </div>
          <div v-for="(e, i) in product.editions" :key="e.id" class="edition" :class="{ flip: i % 2 }" data-reveal>
            <div class="pictures">
              <ShotFigure v-for="s in gallery[e.id] ?? []" :key="s.src" :shot="s" />
              <EditionArt v-if="!gallery[e.id]" :edition="e.id" />
            </div>
            <div class="edition-text">
              <h3 class="h-item" lang="fa">{{ e.name }}</h3>
              <p class="prose">{{ t.game.yarizan.editions[e.id] }}</p>
              <a :href="e.url" class="text-link" target="_blank" rel="noopener"
                >{{ t.game.yarizan.editionLink }}<span class="sr-only"> ({{ t.opensNewTab }})</span> <span aria-hidden="true">↗</span></a
              >
              <span v-if="locale !== 'fa'" class="meta">{{ t.home.persian.other }}</span>
            </div>
          </div>
        </div>
      </section>
    </template>

    <section class="wrap band story">
      <p class="h-section quiet" data-reveal>{{ story.story[0] }}</p>
      <p class="prose" data-reveal>{{ story.story[1] }}</p>
    </section>

    <section v-if="related.length" class="related" aria-labelledby="related-title">
      <div class="wrap band">
        <h2 id="related-title" class="h-section">{{ t.game.newsTitle }}</h2>
        <div class="cards" data-reveal>
          <StoryCard v-for="s in related" :key="s.slug" :story="s" />
        </div>
      </div>
    </section>

    <section class="wrap band status" aria-labelledby="status-title">
      <h2 id="status-title" class="h-item" data-reveal>{{ t.game.statusTitle }}</h2>
      <div data-reveal>
        <p class="status-chip" :class="game.status">{{ t.status[game.status] }}</p>
        <p class="lede">{{ story.note }}</p>
        <ProductActions :product="product" :name="game.name[locale]" :only="['download', 'support']" />
        <a :href="game.url" class="text-link" target="_blank" rel="noopener" :data-site="slug"
          >{{ t.officialSite }}: <span dir="ltr" lang="en">{{ game.host }}</span
          ><span class="sr-only"> ({{ t.opensNewTab }})</span></a
        >
      </div>
    </section>

    <nav class="after" :aria-label="t.game.next">
      <div class="wrap">
        <NuxtLink :to="next.to" class="next">
          <span class="meta">{{ t.game.next }}</span>
          <span class="h-section"
            >{{ next.name }} <span aria-hidden="true">{{ locale === 'fa' ? '←' : '→' }}</span></span
          >
          <span>{{ next.line }}</span>
        </NuxtLink>
        <div class="back">
          <NuxtLink :to="link(`/#${slug}`)" class="text-link">{{ t.game.journey }}</NuxtLink>
          <NuxtLink :to="link('/games/')" class="text-link">{{ t.game.all }}</NuxtLink>
        </div>
      </div>
    </nav>
  </article>
</template>

<style scoped>
.dooma {
  background:
    linear-gradient(rgb(128 215 255 / 0.05) 1px, transparent 1px) 0 0 / 100% 88px,
    linear-gradient(90deg, rgb(128 215 255 / 0.05) 1px, transparent 1px) 50% 0 / 88px 100%,
    var(--bg);
}
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
.hero-inner {
  display: flex;
  align-items: center;
  min-height: min(calc(100svh - var(--header-h)), 860px);
  padding-block: 56px;
}
.copy {
  display: grid;
  gap: 18px;
  justify-items: start;
  width: min(46%, 640px);
}
.name {
  font-size: clamp(64px, 9vw, 150px);
}
html[lang='fa'] .name {
  font-size: clamp(54px, 7vw, 116px);
}
.copy .actions {
  margin-top: 12px;
}
.art {
  position: absolute;
  inset: 0;
  z-index: -1;
}
/* Dooma: the board plays on the far side of the text. */
.dooma .art {
  inset-inline-start: 44%;
}
/* Chista: the whole city, with night behind the words. */
.chista .hero-inner {
  align-items: flex-end;
}
.chista .art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 55%, var(--bg)), linear-gradient(var(--to, 90deg), rgb(5 13 31 / 0.94) 22%, rgb(5 13 31 / 0.55) 52%, transparent 78%);
}
html[dir='rtl'] .chista .art::after {
  --to: -90deg;
}
/* YariZan: the book lies on the physical left of its plate, the open wall on the right takes the text. */
.yarizan .hero-inner {
  direction: ltr;
  justify-content: flex-end;
}
.yarizan .copy {
  direction: ltr;
  width: min(39%, 600px);
}
html[dir='rtl'] .yarizan .copy {
  direction: rtl;
}
.yarizan .art :deep(img) {
  object-position: left center;
}
.yarizan .art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 50%, #e7d2b5d9 72%);
}

.facts-band {
  padding-block: 34px;
  border-block: 1px solid var(--rule);
}
.facts {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px 32px;
}
.facts dt {
  color: var(--soft);
}
.facts dd {
  margin: 4px 0 0;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
}

.moves {
  list-style: none;
  margin: clamp(36px, 4vw, 64px) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(28px, 5vw, 90px);
}
.moves li {
  display: grid;
  gap: 24px;
  align-content: start;
}
.moves svg {
  width: min(100%, 300px);
  direction: ltr;
}
.moves :is(path, circle) {
  fill: none;
  stroke-linecap: round;
}
.grid {
  stroke: #2f7fb8;
  stroke-width: 2;
}
.x {
  stroke: var(--tone);
  stroke-width: 5;
}
.o {
  stroke: #d8a35c;
  stroke-width: 5;
}
.o.fresh {
  stroke: #ffe1a3;
  filter: drop-shadow(0 0 5px #ffb545);
}
.win {
  stroke: #ffe1a3;
  stroke-width: 1.5;
}
.moves text {
  fill: #ffe1a3;
  font: 800 30px var(--font-sans);
}
html[lang='fa'] .moves text {
  font-family: var(--font-fa);
}

.question {
  background: linear-gradient(#050d1f, #0a1b3d 60%, #050d1f);
}
.question .wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: clamp(40px, 7vw, 130px);
  align-items: end;
}
.ask {
  color: var(--tone);
}
.asks,
.points {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}
.asks li {
  padding-block: 16px;
  border-top: 1px solid var(--rule);
  font-size: 18px;
}

.grade {
  display: grid;
  gap: clamp(32px, 5vw, 88px);
}
.grade.pictured {
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
}
.grade-text {
  display: grid;
  gap: 18px;
  justify-items: start;
}
.points {
  margin: 0;
}
.points li {
  display: flex;
  gap: 12px;
  padding-block: 5px;
}
.points li::before {
  content: '';
  flex: none;
  width: 9px;
  height: 9px;
  margin-top: 0.65em;
  border-radius: 50%;
  background: var(--tone);
}
html[lang='fa'] .points li::before {
  margin-top: 0.8em;
}
.editions {
  background: #ead9bd;
}
.head {
  display: grid;
  gap: 14px;
}
.edition {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: clamp(28px, 5vw, 88px);
  align-items: center;
  margin-top: clamp(48px, 6vw, 96px);
}
.edition.flip .pictures {
  order: 1;
}
.edition.flip {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
}
.pictures svg {
  border-radius: 12px;
}
.edition-text {
  display: grid;
  gap: 10px;
  justify-items: start;
}
.edition-text h3 {
  font-family: var(--font-fa);
  font-size: clamp(26px, 2.6vw, 42px);
  line-height: 1.5;
}

.story {
  display: grid;
  gap: 28px;
}
.quiet {
  max-width: 24em;
  font-stretch: 88%;
  font-weight: 600;
  font-size: clamp(22px, 2.3vw, 36px);
  letter-spacing: 0;
  line-height: 1.35;
  text-wrap: pretty;
}
html[lang='fa'] .quiet {
  font-size: clamp(20px, 1.9vw, 30px);
  line-height: 1.9;
}
.related {
  border-top: 1px solid var(--rule);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 40px 32px;
  margin-top: 36px;
}
.status {
  display: grid;
  grid-template-columns: minmax(0, 0.5fr) minmax(0, 1fr);
  gap: 24px clamp(32px, 6vw, 110px);
  border-top: 1px solid var(--rule);
}
.status > div {
  display: grid;
  gap: 16px;
  justify-items: start;
}
.after {
  background: var(--color-ink);
  color: var(--color-cream);
  --soft: #c6cad3;
  --tone: var(--color-gold);
}
.after .wrap {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 32px;
  padding-block: 64px;
}
.next {
  display: grid;
  gap: 6px;
}
.next:hover .h-section {
  color: var(--tone);
}
.next span:last-child,
.next .meta {
  color: var(--soft);
}
.next .h-section span {
  color: inherit;
}
.back {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 28px;
}
@media (max-width: 900px) {
  .hero-inner,
  .yarizan .hero-inner {
    display: block;
    min-height: 0;
    padding-block: 0 56px;
  }
  .copy,
  .yarizan .copy {
    width: auto;
  }
  .art,
  .dooma .art {
    position: relative;
    inset: auto;
    height: min(84vw, 56svh);
    margin-bottom: 12px;
    mask-image: linear-gradient(#000 72%, transparent);
  }
  .yarizan .art::after,
  .chista .art::after {
    display: none;
  }
  .yarizan .art :deep(img) {
    object-position: 14% center;
  }
  .facts {
    grid-template-columns: 1fr 1fr;
  }
  .moves,
  .question .wrap,
  .grade.pictured,
  .edition,
  .edition.flip,
  .status {
    grid-template-columns: 1fr;
  }
  .edition.flip .pictures {
    order: 0;
  }
  .moves svg {
    width: 200px;
  }
}
</style>
