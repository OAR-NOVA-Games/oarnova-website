<script setup lang="ts">
// Dooma's board: CSS 3D, rendered on the server in its final pose. JourneyStage's timeline builds it up from scroll.
// The pieces are illustrative and show no winning line. As `ghost` (in the stage overlay) it is an empty board that the
// same timeline turns, holding only the centre O, which carries on to Chista's star while the real one is hidden.
defineProps<{ ghost?: boolean }>()
const lines = [
  'M50 33.3H99',
  'M50 33.3H1',
  'M50 66.7H99',
  'M50 66.7H1',
  'M33.3 50V1',
  'M33.3 50V99',
  'M66.7 50V1',
  'M66.7 50V99',
  'M50 1H99V99H50',
  'M50 1H1V99H50',
]
const cells = ['o', 'x', '', 'x', 'o', 'x', '', 'o', '']
</script>

<template>
  <div v-if="ghost" class="space ghost" aria-hidden="true">
    <div class="board">
      <div class="cell">
        <div class="lifted o"><i v-for="z in 7" :key="z" class="layer" :style="{ transform: `translateZ(${2 * z}px)` }" /></div>
      </div>
    </div>
  </div>
  <div v-else class="space" aria-hidden="true">
    <div class="board">
      <i v-for="z in 9" :key="z" class="base" :style="{ transform: `translateZ(${-2 * z}px)` }" />
      <div v-for="(c, i) in cells" :key="i" class="tile" :style="{ left: `${0.8 + (i % 3) * 33.15}%`, top: `${0.8 + Math.floor(i / 3) * 33.15}%` }">
        <div v-if="c" class="piece" :class="c"><i v-for="z in 7" :key="z" class="layer" :style="{ transform: `translateZ(${2 * z}px)` }" /></div>
      </div>
      <!-- The opening spark draws the grid from its centre; only the timeline makes it visible. -->
      <svg class="trace" viewBox="0 0 100 100">
        <path v-for="d in lines" :key="d" pathLength="1" :d="d" />
      </svg>
      <!-- Grid crossings: measured by utils/journeyTransit.ts, never painted. -->
      <i v-for="n in 16" :key="n" class="node" :style="{ left: `${((n - 1) % 4) * 33.333}%`, top: `${Math.floor((n - 1) / 4) * 33.333}%` }" />
    </div>
  </div>
</template>

<style scoped>
.space {
  --size: min(43vw, 66vh);
  position: absolute;
  left: 31%;
  top: 52%;
  width: var(--size);
  height: var(--size);
  transform: translate(-50%, -50%);
  perspective: 1300px;
}
.board,
.tile,
.cell,
.piece,
.lifted,
.layer {
  position: absolute;
  transform-style: preserve-3d;
}
.board {
  inset: 0;
  border-radius: 6%;
  background: linear-gradient(135deg, #83edff, #0064bc 45%, #4dabff);
  box-shadow:
    0 0 60px #00aaff55,
    0 0 4px #dffbff;
  transform: rotate(-11deg) rotateX(35deg);
}
.trace {
  position: absolute;
  inset: 0;
  overflow: visible;
  opacity: 0;
  transform: translateZ(8px);
}
.trace path {
  fill: none;
  stroke: #ffe3a6;
  stroke-width: 0.7;
  stroke-dasharray: 1;
  filter: drop-shadow(0 0 1.5px #ffb03b);
}
.node {
  position: absolute;
  width: 0;
  height: 0;
}
.base {
  position: absolute;
  inset: 0;
  border-radius: 6%;
  background: linear-gradient(110deg, #012c4d, #2976b3 30%, #061833 66%, #15538a);
}
.tile {
  width: 32.1%;
  height: 32.1%;
  border-radius: 10%;
  background: radial-gradient(ellipse at top left, #1f537d, #092442 47%, #03142e);
  box-shadow:
    inset 1px 2px 3px #abedff99,
    inset -3px -4px 6px #0009,
    0 0 7px #00d9ff;
}
.piece,
.lifted,
.layer {
  inset: 0;
}
/* Same place and resting depth as the centre tile and its piece. */
.cell {
  left: 33.95%;
  top: 33.95%;
  width: 32.1%;
  height: 32.1%;
  transform: translateZ(2px);
}
.lifted {
  transform: translateZ(4px);
}
.ghost .board {
  background: none;
  box-shadow: none;
}
.layer::before,
.layer::after {
  position: absolute;
}
.o .layer::before {
  content: '';
  inset: 16%;
  border-radius: 50%;
  border: calc(var(--size) * 0.041) solid #ba7942;
}
.o .layer:last-child::before {
  border-color: #ffe7b0;
  box-shadow:
    inset 0 0 7px #ffd376,
    0 0 18px #ffa22d,
    0 0 4px 2px #fff;
}
.x .layer::before,
.x .layer::after {
  content: '';
  width: 16%;
  height: 84%;
  left: 42%;
  top: 8%;
  border-radius: 12%;
  transform: rotate(45deg);
  background: #0063c0;
}
.x .layer::after {
  transform: rotate(-45deg);
}
.x .layer:last-child::before,
.x .layer:last-child::after {
  background: linear-gradient(35deg, #0aa9fa, #8cf3ff 55%, #0888ef);
  box-shadow:
    0 0 14px #00b7ff,
    inset 0 0 3px #fff;
}
@media (max-aspect-ratio: 6/5) {
  .space {
    --size: min(63vw, 40vh);
    left: 43%;
    top: calc(var(--header-h) + 23svh);
  }
}
</style>
