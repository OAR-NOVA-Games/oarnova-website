<script setup lang="ts">
import type { StoryCard as Card } from '~/types/news'

// One feature and up to three compact titles, each once. The feature comes first in reading order, so phones show it first.
const props = defineProps<{ stories: Card[]; level?: 2 | 3 }>()
const lead = computed(() => props.stories[0])
const rest = computed(() => props.stories.slice(1, 4))
</script>

<template>
  <div v-if="lead" class="group" :class="{ single: !rest.length }">
    <StoryCard :story="lead" size="lead" :level="level" />
    <div v-if="rest.length" class="rest">
      <StoryCard v-for="s in rest" :key="s.slug" :story="s" size="compact" :level="level" />
    </div>
  </div>
</template>

<style scoped>
.group {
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
  .group {
    grid-template-columns: 1fr;
  }
}
</style>
