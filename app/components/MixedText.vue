<script setup lang="ts">
// Text of one language that may contain words of the other: those are marked, so screen readers switch voice and the
// right font and direction apply (Persian product names inside English stories, single letters included).
const props = defineProps<{ text: string }>()
const { locale } = useLocale()
const parts = computed(() => (locale.value === 'en' ? props.text.split(/([\u0600-\u06ff](?:[\u0600-\u06ff\u200c\s]*[\u0600-\u06ff])?)/) : [props.text]))
</script>

<template>
  <template v-for="(p, i) in parts" :key="i"
    ><bdi v-if="i % 2" lang="fa">{{ p }}</bdi
    ><template v-else>{{ p }}</template></template
  >
</template>
