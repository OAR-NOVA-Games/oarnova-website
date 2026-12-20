<script setup lang="ts">
// Official lockup of the parent group, unchanged; it always leads to the explanation on the studio page.
const { t, link, locale } = useLocale()
</script>

<template>
  <NuxtLink :to="link('/about/#group')" class="group">
    <span class="text">{{ t.group }}</span>
    <img v-if="locale === 'fa'" src="/media/group/fa-horizontal.svg" width="1566" height="321" alt="" loading="lazy" />
    <img v-else src="/media/group/horizontal.svg" width="1576" height="321" alt="" loading="lazy" />
  </NuxtLink>
</template>

<style scoped>
.group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 40px;
  min-height: 48px;
  color: #f9f4e9;
}
img {
  width: 200px;
  transition: opacity 0.25s;
}
.text {
  font-size: 15px;
  font-weight: 550;
}
.group:hover .text {
  text-decoration: underline;
  text-underline-offset: 0.35em;
}
</style>
