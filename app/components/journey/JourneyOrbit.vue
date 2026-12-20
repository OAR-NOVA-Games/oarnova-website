<script setup lang="ts">
// Orbital chapter navigation. Always on the physical right edge, in both languages. Real hash links: they work
// without JavaScript, on touch and by keyboard.
const props = defineProps<{ items: { id: string; name: string }[]; current: number; progress: number }>()
const { t, link } = useLocale()
const at = (p: number) => ({ left: `${62 - 120 * p * (1 - p)}%`, top: `${100 * p}%` })
const path = 'M62 0 Q2 50 62 100'
const offset = computed(() => 400 * (1 - props.progress))
</script>

<template>
  <nav class="orbit" :aria-label="t.home.journey.orbit">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path :d="path" />
      <path class="trail" pathLength="400" :d="path" :style="{ strokeDashoffset: offset }" />
    </svg>
    <span class="track" :style="{ transform: `translate(${at(progress).left}, ${at(progress).top})` }" aria-hidden="true"><i class="spark" /></span>
    <NuxtLink
      v-for="(it, i) in items"
      :key="it.id"
      :to="`${link('/')}#${it.id}`"
      class="stop"
      :style="at(i / (items.length - 1))"
      :aria-current="i === current ? 'step' : undefined"
    >
      <img :src="`/media/journey/mini-${it.id === 'tabletop' ? 'meepluna' : it.id}.webp`" width="112" height="112" alt="" />
      <span>{{ it.name }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.orbit {
  position: absolute;
  right: max(1vw, env(safe-area-inset-right));
  top: calc(50% + var(--header-h) / 2);
  transform: translateY(-50%);
  width: clamp(67px, 7vw, 114px);
  height: clamp(228px, 56svh, 570px);
  color: #ffce87;
  pointer-events: auto;
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
path {
  fill: none;
  stroke: var(--line, rgb(255 255 255 / 0.35));
  vector-effect: non-scaling-stroke;
}
.trail {
  stroke: currentColor;
  stroke-dasharray: 400;
  vector-effect: none;
  stroke-width: 0.5;
}
/* Moved by transform (no layout shift). Offset by one box, so it never reaches past the orbit and widens the page. */
.track {
  position: absolute;
  inset: -100% 100% 100% -100%;
}
.spark {
  position: absolute;
  left: 100%;
  top: 100%;
  width: 7px;
  height: 7px;
  margin: -3.5px;
  border-radius: 50%;
  background: #fff;
  box-shadow:
    0 0 8px 4px #ffbd51,
    0 0 28px 12px #ffaa3177;
}
.stop {
  position: absolute;
  width: 44px;
  height: 44px;
  margin: -22px;
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.stop::after {
  content: '';
  position: absolute;
  inset: 1px;
  border: 1px dashed currentColor;
  border-radius: 50%;
  opacity: 0;
}
.stop[aria-current]::after {
  opacity: 0.9;
}
.stop img {
  width: 31px;
  height: 31px;
  object-fit: contain;
  filter: drop-shadow(0 1px 3px #010613);
  transition: transform 0.32s var(--ease-out-expo);
}
.stop:is([aria-current], :hover, :focus-visible) img {
  transform: scale(1.3);
}
/* The accessible name is always in the tree; the visible label appears on hover and focus. */
.stop span {
  position: absolute;
  right: 115%;
  white-space: nowrap;
  padding: 6px 14px;
  border: 1px solid rgb(255 255 255 / 0.25);
  border-radius: 18px;
  background: #09101d;
  color: #fff;
  font-size: 14px;
  opacity: 0;
  pointer-events: none;
}
.stop:is(:hover, :focus-visible) span {
  opacity: 1;
}
@media (max-aspect-ratio: 6/5) {
  .orbit {
    width: 60px;
    right: max(2px, env(safe-area-inset-right));
  }
  .stop img {
    width: 27px;
    height: 27px;
  }
}
@media (max-height: 340px) {
  .orbit {
    display: none;
  }
}
</style>

<style>
html.menu-open .orbit {
  visibility: hidden;
}
</style>
