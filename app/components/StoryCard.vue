<script setup lang="ts">
import { games } from '~/content/games'
import type { StoryCard } from '~/types/news'

// One story in a list. The whole card is clickable through the heading's link; the date comes from the record.
const props = defineProps<{ story: StoryCard; size?: 'lead' | 'compact'; level?: 2 | 3 }>()
const { t, link, locale } = useLocale()
const { date } = useNews()
// A compact thumbnail repeats its title, so it is decorative; the lead keeps the description.
const compact = computed(() => props.size === 'compact')
const product = computed(() => {
  const p = props.story.product
  return !p ? null : p === 'meepluna' ? t.value.home.meepluna.name : games[p].name[locale.value]
})
</script>

<template>
  <article class="card" :class="size">
    <img
      :src="story.cover.small"
      :srcset="`${compact && story.cover.thumb ? `${story.cover.thumb} 480w, ` : ''}${story.cover.small} ${story.cover.width / 2}w, ${story.cover.src} ${story.cover.width}w`"
      :sizes="compact ? '(max-width: 767px) 92vw, 260px' : '(max-width: 1023px) 92vw, 56vw'"
      :width="story.cover.width"
      :height="story.cover.height"
      :alt="compact ? '' : story.cover.alt[locale]"
      loading="lazy"
      decoding="async"
    />
    <div class="text">
      <p class="meta info">
        <span>{{ t.news.categories[story.category] }}</span>
        <span v-if="product">{{ product }}</span>
        <time v-if="story.publishedAt" :datetime="story.publishedAt">{{ date(story.publishedAt) }}</time>
        <span v-else class="draft" data-preview>{{ t.news.preview }}</span>
      </p>
      <component :is="`h${level ?? 3}`" :class="size === 'lead' ? 'h-section title' : 'h-item title'">
        <NuxtLink :to="link(`/news/${story.slug}/`)"><MixedText :text="story.title[locale]" /></NuxtLink>
      </component>
      <p v-if="size !== 'compact'" class="deck"><MixedText :text="story.deck[locale]" /></p>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  gap: 20px;
  align-content: start;
}
img {
  width: 100%;
  border-radius: 10px;
}
.text {
  display: grid;
  gap: 10px;
  align-content: start;
}
.info {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 16px;
  color: var(--soft);
}
.draft {
  color: var(--tone);
}
.lead .title {
  font-size: clamp(28px, 2.9vw, 48px);
}
html[lang='fa'] .lead .title {
  font-size: clamp(25px, 2.3vw, 38px);
}
.title a::after {
  content: '';
  position: absolute;
  inset: 0;
}
.card:hover .title {
  text-decoration: underline;
  text-decoration-color: var(--tone);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.2em;
}
.card:focus-within {
  outline: 2px solid var(--tone);
  outline-offset: 8px;
  border-radius: 6px;
}
.title a:focus-visible {
  outline: none;
}
.deck {
  max-width: 36em;
  color: var(--soft);
}
@media (min-width: 768px) {
  .compact {
    grid-template-columns: minmax(150px, 260px) 1fr;
    gap: 22px;
  }
}
</style>
