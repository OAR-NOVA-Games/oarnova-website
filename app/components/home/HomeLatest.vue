<script setup lang="ts">
// The featured story and up to three more. Rendered only when there is something to read.
const { t, link } = useLocale()
const { cards } = useNews()
const root = ref<HTMLElement | null>(null)
useReveal(root)
</script>

<template>
  <section v-if="cards.length" id="latest" ref="root" class="latest surface" aria-labelledby="latest-title">
    <div class="wrap band">
      <header>
        <h2 id="latest-title" class="h-section">{{ t.home.latest.title }}</h2>
        <NuxtLink :to="link('/news/')" class="text-link">{{ t.home.latest.all }}</NuxtLink>
      </header>
      <StoryGroup :stories="cards" data-reveal />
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
</style>
