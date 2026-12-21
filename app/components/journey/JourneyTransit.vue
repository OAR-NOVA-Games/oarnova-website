<script setup lang="ts">
// Vector props that travel between chapters. Moved by utils/journeyTransit.ts; invisible until then and without JavaScript.
</script>

<template>
  <svg class="transit" aria-hidden="true">
    <g class="plate">
      <g class="star">
        <polygon />
        <circle v-for="i in 16" :key="i" r="4.5" />
      </g>
      <rect class="pane" x="566" y="445" width="48" height="141" rx="22" />
      <path class="trail-path" pathLength="1" d="M866 312C1000 215 610 430 856 661.7" />
      <circle class="wake" r="9" />
      <path class="edge" pathLength="1" d="M751.5 618L985.7 656.6" />
    </g>
  </svg>
</template>

<style scoped>
.transit {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.plate > * {
  visibility: hidden;
}
circle {
  fill: #fff3d0;
  filter: drop-shadow(0 0 6px #ffc65c);
}
/* The plane is painted into the YariZan plate; only the light of its wake travels. */
.wake {
  filter: drop-shadow(0 0 8px #ffbf51) drop-shadow(0 0 22px #ffbf51);
}
polygon {
  fill: none;
  stroke: #ffdf9b;
  stroke-width: 2;
}
.pane {
  fill: #ffcf7a66;
  stroke: #ffe9b8;
  stroke-width: 2.5;
  filter: drop-shadow(0 0 14px #ffb648);
}
.trail-path,
.edge {
  fill: none;
  stroke: #ffe3ad;
  stroke-dasharray: 1;
}
.trail-path {
  stroke-width: 1.5;
}
.edge {
  stroke-width: 4;
  stroke-linecap: round;
  filter: drop-shadow(0 0 7px #ffb648);
}
</style>
