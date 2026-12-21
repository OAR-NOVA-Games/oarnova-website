<script setup lang="ts">
import { bodies } from '#build/news-bodies.mjs'
import { cards as all } from '#build/news-cards.mjs'
import { siteUrl } from '~/content/games'
import { products } from '~/content/products'

definePageMeta({
  validate: (route) => all.some((s) => s.slug === route.params.slug),
})

const route = useRoute()
const { t, link, locale } = useLocale()
const { cards, date } = useNews()
// Fixed for the life of the page: another story is another page instance.
const story = cards.find((s) => s.slug === route.params.slug)!
const body = computed(() => bodies[story.slug]![locale.value])
const more = cards.filter((s) => s.slug !== story.slug).slice(0, 2)
const product = story.product && products[story.product]
// The subject of the story leads to its own store page. Only an independent title is introduced as separate from Grade 1.
const standalone = product?.editions?.find((e) => e.id === story.edition)
const store = product && story.edition && story.edition === product.flagship ? product.store?.gradeOne : standalone?.url
const root = ref<HTMLElement | null>(null)
useReveal(root)

const path = `/news/${story.slug}/`
const published = story.status === 'published' ? story.publishedAt : undefined
const studio = { '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'OAR NOVA Games Studio', url: siteUrl }
useSeo(() => ({
  title: `${story.title[locale.value]} — ${t.value.footer.rights}`,
  description: story.deck[locale.value],
  // Drafts exist in the local preview only and never claim an address.
  path: published && path,
  image: story.cover.share,
  published,
  jsonLd: published
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: story.title[locale.value],
        description: story.deck[locale.value],
        datePublished: published,
        inLanguage: locale.value,
        image: `${siteUrl}${story.cover.share}`,
        mainEntityOfPage: `${siteUrl}${link(path)}`,
        author: studio,
        publisher: studio,
      }
    : undefined,
}))
</script>

<template>
  <div ref="root" class="surface" :class="story.product && `w-${story.product}`">
    <article>
      <header class="wrap head">
        <nav :aria-label="t.news.breadcrumb">
          <ol class="crumbs meta">
            <li>
              <NuxtLink :to="link('/')">{{ t.news.home }}</NuxtLink>
            </li>
            <li>
              <NuxtLink :to="link('/news/')">{{ t.news.title }}</NuxtLink>
            </li>
          </ol>
        </nav>
        <h1 class="h-page" data-intro><MixedText :text="story.title[locale]" /></h1>
        <p class="lede" data-intro><MixedText :text="story.deck[locale]" /></p>
        <p class="meta info">
          <span>{{ t.news.categories[story.category] }}</span>
          <time v-if="story.publishedAt" :datetime="story.publishedAt">{{ date(story.publishedAt) }}</time>
          <span v-else class="draft" data-preview>{{ t.news.preview }}</span>
        </p>
      </header>
      <div class="wrap">
        <img
          class="cover"
          :src="story.cover.src"
          :srcset="`${story.cover.small} ${story.cover.width / 2}w, ${story.cover.src} ${story.cover.width}w`"
          sizes="(max-width: 1240px) 94vw, 1160px"
          :width="story.cover.width"
          :height="story.cover.height"
          :alt="story.cover.alt[locale]"
          fetchpriority="high"
        />
      </div>

      <div class="wrap body">
        <template v-for="(b, i) in body" :key="i">
          <h2 v-if="b.type === 'h2'" class="h-item"><MixedText :text="b.text" /></h2>
          <ul v-else-if="b.type === 'list'">
            <li v-for="(item, j) in b.items" :key="j"><MixedText :text="item" /></li>
          </ul>
          <figure v-else-if="b.type === 'figure'">
            <img :src="b.src" :width="b.width" :height="b.height" :alt="b.alt" loading="lazy" decoding="async" />
            <figcaption class="meta"><MixedText :text="b.caption" /></figcaption>
          </figure>
          <p v-else><MixedText :text="b.text" /></p>
        </template>

        <footer v-if="product">
          <div class="actions">
            <a v-if="store" :href="store" class="act primary" target="_blank" rel="noopener">
              <span
                >{{ t.news.storeLink }}<span class="sr-only"> ({{ t.opensNewTab }})</span> <span aria-hidden="true">↗</span></span
              >
              <small v-if="locale !== 'fa'">{{ t.home.persian.other }}</small>
            </a>
            <NuxtLink :to="link(product.showcase!)" class="act">{{ t.news.productLink }}</NuxtLink>
          </div>
          <p v-if="standalone && product.store" class="grade">
            <a :href="product.store.gradeOne" target="_blank" rel="noopener" class="text-link"
              >{{ t.news.gradeOne }}<span class="sr-only"> ({{ t.opensNewTab }})</span> <span aria-hidden="true">↗</span></a
            >
            <span class="meta">{{ t.news.gradeOneBody }}</span>
            <span v-if="locale !== 'fa'" class="meta">{{ t.home.persian.other }}</span>
          </p>
          <NuxtLink :to="link('/about/#group')" class="meta endorse">{{ t.group }}</NuxtLink>
        </footer>
      </div>
    </article>

    <aside class="more surface" :aria-label="t.news.related">
      <div class="wrap band">
        <template v-if="more.length">
          <h2 class="h-section">{{ t.news.related }}</h2>
          <div class="cards">
            <StoryCard v-for="s in more" :key="s.slug" :story="s" data-reveal />
          </div>
        </template>
        <NuxtLink :to="link('/news/')" class="text-link">{{ t.news.back }}</NuxtLink>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.head {
  display: grid;
  gap: 20px;
  padding-block: 28px 40px;
}
.head > * {
  width: min(100%, 1160px);
  margin-inline: auto;
}
.head h1 {
  font-size: clamp(36px, 5vw, 80px);
}
.head .lede {
  max-width: 1160px;
}
html[lang='fa'] .head h1 {
  font-size: clamp(29px, 3.4vw, 56px);
  line-height: 1.5;
}
.crumbs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  gap: 10px;
}
.crumbs li {
  display: flex;
  align-items: center;
  gap: 10px;
}
.crumbs li + li::before {
  content: '/';
  opacity: 0.5;
}
.crumbs a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.crumbs a:hover,
.endorse:hover {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}
.info {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  color: var(--soft);
}
.draft {
  color: var(--tone);
}
.cover {
  width: 100%;
  max-width: 1160px;
  margin-inline: auto;
  border-radius: 14px;
}
.body {
  max-width: calc(38em + 2 * var(--gutter));
  margin-inline: auto;
  padding-block: clamp(40px, 5vw, 72px);
  font-size: 18px;
}
.body > :is(p, ul) {
  margin-block: 1.1em;
  text-wrap: pretty;
}
.body ul {
  list-style: disc;
  padding-inline-start: 1.3em;
}
.body > h2 {
  margin-block: 2em 0.5em;
}
figure {
  margin: 40px 0;
}
@media (min-width: 1200px) {
  figure {
    margin-inline: -120px;
  }
}
figure img {
  width: 100%;
  border-radius: 12px;
}
figcaption {
  margin-top: 12px;
  color: var(--soft);
}
.body footer {
  display: grid;
  gap: 18px;
  justify-items: start;
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid var(--rule);
}
.grade {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 18px;
}
.grade .meta,
.endorse {
  color: var(--soft);
}
.endorse {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.more {
  --bg: var(--color-ink);
  --fg: var(--color-cream);
  --soft: #c6cad3;
  --tone: var(--color-gold);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 48px clamp(32px, 4vw, 64px);
  margin-block: 36px 40px;
}
</style>
