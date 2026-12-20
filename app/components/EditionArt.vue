<script setup lang="ts">
// Original drawings of what each standalone YariZan game is about. They stand in until screenshots are approved for
// publication; they are illustrations, not game screens.
defineProps<{ edition: string }>()
const rod = Array.from({ length: 10 }, (_, i) => i)
</script>

<template>
  <svg class="edition" viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#efe0c6" />
    <template v-if="edition === 'number-builder'">
      <g v-for="(x, c) in [40, 122, 204]" :key="x">
        <rect :x="x" y="26" width="76" height="128" rx="8" :fill="['#f7d9a8', '#cfe3d6', '#f3c9b8'][c]" />
      </g>
      <g fill="#8c3312">
        <rect v-for="i in 3" :key="`a${i}`" x="62" :y="20 + i * 32" width="32" height="26" rx="3" />
      </g>
      <g fill="#2f7a6a">
        <rect v-for="i in 3" :key="`b${i}`" :x="126 + i * 14" y="46" width="8" height="88" rx="2" />
      </g>
      <g fill="#c98a1b">
        <rect v-for="i in 3" :key="`c${i}`" x="234" :y="26 + i * 30" width="16" height="16" rx="3" />
      </g>
    </template>
    <template v-else-if="edition === 'bundle-builder'">
      <rect v-for="i in rod" :key="`r${i}`" :x="34" :y="20 + i * 14" width="12" height="12" rx="2" fill="#2f7a6a" />
      <path d="M62 90h26m-8-8l8 8-8 8" fill="none" stroke="#35231a" stroke-width="3" />
      <g fill="#3566a8">
        <template v-for="y in rod" :key="`y${y}`"><rect v-for="x in rod" :key="x" :x="106 + x * 14" :y="20 + y * 14" width="12" height="12" rx="2" /></template>
      </g>
      <rect v-for="i in 3" :key="`o${i}`" :x="266" :y="20 + i * 28" width="18" height="18" rx="3" fill="#c98a1b" />
    </template>
    <template v-else>
      <g fill="#fff8ea" stroke="#35231a" stroke-opacity=".25">
        <rect x="222" y="56" width="62" height="68" rx="8" />
        <rect x="134" y="56" width="62" height="68" rx="8" />
        <rect x="30" y="50" width="78" height="80" rx="8" fill="#cfe3d6" />
      </g>
      <g class="letters" fill="#35231a" text-anchor="middle">
        <text x="253" y="100">س</text>
        <text x="165" y="100" fill="#b33a22">ا</text>
        <text x="69" y="102">سا</text>
      </g>
      <path d="M209 82v16m-8-8h16M112 84h14m-14 10h14" stroke="#35231a" stroke-width="3" fill="none" />
    </template>
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: 100%;
}
.letters {
  font:
    700 38px 'Vazirmatn Variable',
    Tahoma,
    sans-serif;
}
</style>
