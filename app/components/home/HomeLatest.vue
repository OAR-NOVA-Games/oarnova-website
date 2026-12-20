<script setup lang="ts">
// Up to three stories: one lead, the rest compact. Rendered only when there is something to read.
const { t, link } = useLocale()
const { cards } = useNews()
const [lead, ...rest] = cards.slice(0, 3)
const root = ref<HTMLElement | null>(null)
useReveal(root)
</script>

<template>
  <section v-if="lead" id="latest" ref="root" class="latest surface" aria-labelledby="latest-title">
    <div class="wrap band">
      <header>
        <h2 id="latest-title" class="h-section">{{ t.home.latest.title }}</h2>
        <NuxtLink :to="link('/news/')" class="text-link">{{ t.home.latest.all }}</NuxtLink>
      </header>
      <div class="grid" :class="{ single: !rest.length }" data-reveal>
        <StoryCard :story="lead" size="lead" />
        <div v-if="rest.length" class="rest">
          <StoryCard v-for="s in rest" :key="s.slug" :story="s" size="compact" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.latest {
  --bg: var(--color-ink-2);
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 32px;
  margin-bottom: clamp(32px, 4vw, 56px);
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: clamp(40px, 5vw, 88px);
}
.single {
  grid-template-columns: minmax(0, 900px);
}
.rest {
  display: grid;
  gap: 40px;
  align-content: start;
}
@media (max-width: 1023px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
