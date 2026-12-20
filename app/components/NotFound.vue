<script setup lang="ts">
const { t, link } = useLocale()
useSeo(() => ({ title: t.value.seo.notFound.title, description: t.value.seo.notFound.description }))
</script>

<template>
  <section class="nf" aria-labelledby="nf-title">
    <!-- An orbit with nobody on it. -->
    <svg viewBox="0 0 600 600" aria-hidden="true">
      <ellipse cx="300" cy="300" rx="280" ry="120" transform="rotate(-18 300 300)" />
      <circle class="gap" cx="300" cy="300" r="92" />
      <circle class="spark" cx="566" cy="214" r="6" />
    </svg>
    <div class="wrap">
      <h1 id="nf-title" class="h-page">{{ t.notFound.title }}</h1>
      <p class="lede">{{ t.notFound.body }}</p>
      <div class="actions">
        <NuxtLink :to="link('/')" class="act primary">{{ t.notFound.home }}</NuxtLink>
        <NuxtLink :to="link('/games/')" class="act">{{ t.notFound.games }}</NuxtLink>
        <NuxtLink :to="link('/contact/#support')" class="act">{{ t.notFound.contact }}</NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nf {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  min-height: calc(100svh - var(--header-h));
  padding-block: 80px;
}
.wrap {
  position: relative;
  display: grid;
  gap: 24px;
}
h1 {
  max-width: 9em;
}
.lede {
  max-width: 26em; /* stays clear of the orbit */
}
svg {
  position: absolute;
  inset-inline-end: -4%;
  top: 50%;
  width: min(64vw, 760px);
  translate: 0 -50%;
}
svg * {
  fill: none;
  stroke: var(--tone);
  stroke-opacity: 0.5;
}
.gap {
  stroke-dasharray: 3 10;
}
svg .spark {
  fill: #fff3d6;
  stroke-opacity: 1;
  filter: drop-shadow(0 0 12px #ffb545);
}
@media (max-width: 900px) {
  svg {
    opacity: 0.3;
  }
}
</style>
