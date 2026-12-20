<script setup lang="ts">
const { t } = useLocale()
const { cards } = useNews()
const [lead, ...rest] = cards
const root = ref<HTMLElement | null>(null)
useReveal(root)
useSeo(() => ({ title: t.value.seo.news.title, description: t.value.seo.news.description, path: '/news/' }))
</script>

<template>
  <div ref="root">
    <header class="intro wrap">
      <h1 class="h-page" data-intro>{{ t.news.title }}</h1>
      <p class="lede" data-intro>{{ t.news.intro }}</p>
    </header>
    <div class="wrap list">
      <StoryCard v-if="lead" :story="lead" size="lead" :level="2" class="first" />
      <div v-if="rest.length" class="rest">
        <StoryCard v-for="s in rest" :key="s.slug" :story="s" :level="2" data-reveal />
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro {
  display: grid;
  gap: 20px;
  padding-block: clamp(56px, 7vw, 110px) clamp(40px, 5vw, 72px);
}
.list {
  padding-bottom: clamp(72px, 9vw, 150px);
}
.rest {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 64px clamp(32px, 5vw, 80px);
  margin-top: clamp(56px, 6vw, 96px);
}
@media (min-width: 1024px) {
  .first {
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: clamp(32px, 4vw, 72px);
    align-items: center;
  }
}
</style>
