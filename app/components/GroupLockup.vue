<script setup lang="ts">
// The group's foil lockup in the page language. Decorative: the text beside it names the group.
defineProps<{ sizes: string }>()
const { locale } = useLocale()
const lockup = computed(() =>
  locale.value === 'fa' ? { file: 'foil-fa-horizontal', width: 1410, height: 254 } : { file: 'foil-horizontal', width: 1252, height: 254 },
)
</script>

<template>
  <img
    :src="`/media/group/${lockup.file}-640.webp`"
    :srcset="`/media/group/${lockup.file}-640.webp 640w, /media/group/${lockup.file}.webp ${lockup.width}w`"
    :sizes="sizes"
    :width="lockup.width"
    :height="lockup.height"
    alt=""
    loading="lazy"
    decoding="async"
  />
</template>
