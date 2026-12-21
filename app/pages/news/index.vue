<script setup lang="ts">
const { t } = useLocale()
const { cards } = useNews()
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
      <StoryGroup :stories="cards" :level="2" />
      <div v-if="cards.length > 4" class="older">
        <StoryCard v-for="s in cards.slice(4)" :key="s.slug" :story="s" size="compact" :level="2" data-reveal />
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
.older {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 40px clamp(32px, 5vw, 80px);
  margin-top: clamp(56px, 6vw, 96px);
}
</style>
