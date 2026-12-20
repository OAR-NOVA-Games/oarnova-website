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
      <g class="plane">
        <path fill="#e0624c" d="M76-52L-75.5-3L-33.5 9z" />
        <path fill="#8f2a20" d="M76-52L-33.5 9L-30.3 51.7z" />
        <path fill="#b33d2f" d="M76-52L-30.3 51.7L-11 18z" />
        <path fill="#d4523f" d="M76-52L-11 18L34.5 42z" />
      </g>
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
