<script setup lang="ts">
// Official lockup of the parent group, unchanged; it always leads to the explanation on the studio page.
const { t, link, locale } = useLocale()
</script>

<template>
  <NuxtLink :to="link('/about/#group')" class="group">
    <img v-if="locale === 'fa'" src="/media/group/fa-horizontal.svg" width="1566" height="321" alt="" loading="lazy" />
    <img v-else src="/media/group/horizontal.svg" width="1576" height="321" alt="" loading="lazy" />
    <span class="meta">{{ t.group }}</span>
  </NuxtLink>
</template>

<style scoped>
.group {
  display: inline-grid;
  justify-items: start;
  gap: 12px;
  color: #f9f4e9;
}
img {
  width: 190px;
}
.meta {
  color: var(--soft);
}
.group:hover .meta {
  text-decoration: underline;
  text-underline-offset: 0.3em;
}
</style>
