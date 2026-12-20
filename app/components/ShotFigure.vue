<script setup lang="ts">
import type { Shot } from '~/types/news'

// A real game screen with its caption. Never cropped, so nothing of the interface is hidden.
// Shots exist in the local preview only (scripts/news.mjs), hence the label.
defineProps<{ shot: Shot }>()
const { locale, t } = useLocale()
</script>

<template>
  <figure class="shot">
    <img :src="shot.src" :width="shot.width" :height="shot.height" :alt="shot.alt[locale]" loading="lazy" decoding="async" />
    <figcaption class="meta">
      <MixedText :text="shot.caption[locale]" />
      <span class="draft" data-preview>{{ t.news.preview }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
figure {
  margin: 0;
}
img {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 24px 60px -28px rgb(20 10 0 / 0.55);
}
figcaption {
  margin-top: 14px;
  color: var(--soft);
  max-width: 44em;
}
.draft {
  display: block;
  color: var(--tone);
}
</style>
