<script setup lang="ts">
// What travels between chapters. Moved by utils/journeyTransit.ts; invisible until then and without JavaScript.
// The SVG holds light in plate pixels; .lifts holds objects cut from the plates (and Dooma's centre O), each shown only
// while its own place in the painting is covered (a patch in the scene, the hidden piece, or the incoming scene). Their
// files load once the visitor starts scrolling, not with the page.
</script>

<template>
  <svg class="transit" aria-hidden="true">
    <g class="plate">
      <g class="star">
        <polygon />
        <circle v-for="i in 16" :key="i" r="4.5" />
      </g>
      <!-- The west point of Chista's star: a golden shard that turns like a page on its way to the window. -->
      <polygon class="shard" points="447.5,126 478.2,97.2 492,126 478.2,155" />
      <rect class="pane" x="566" y="445" width="48" height="141" rx="22" />
      <path class="trail-path" pathLength="1" d="M870 312.5C1000 215 610 430 856 661.7" />
      <circle class="wake" r="9" />
      <path class="edge" pathLength="1" d="M751.5 618L985.7 656.6" />
    </g>
  </svg>
  <div class="lifts" aria-hidden="true">
    <i class="energy" />
    <img class="lift fragment" data-src="/media/journey/lift-fragment.webp" width="92" height="78" alt="" decoding="async" />
    <div class="carry"><JourneyBoard ghost /></div>
    <img class="lift plane" data-src="/media/journey/lift-plane.webp" width="200" height="145" alt="" decoding="async" />
    <img class="lift meeple" data-src="/media/journey/lift-meeple.webp" width="401" height="466" alt="" decoding="async" />
  </div>
</template>

<style scoped>
.transit,
.lifts,
.carry {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lifts {
  overflow: hidden;
}
.plate > *,
.lifts > * {
  visibility: hidden;
}
circle {
  fill: #fff3d0;
  filter: drop-shadow(0 0 6px #ffc65c);
}
/* The painted plane's light: it travels just behind the lifted plane. */
.wake {
  filter: drop-shadow(0 0 8px #ffbf51) drop-shadow(0 0 22px #ffbf51);
}
polygon {
  fill: none;
  stroke: #ffdf9b;
  stroke-width: 2;
}
.shard {
  fill: #ffe2a0;
  stroke: #fff4d6;
  stroke-width: 1.5;
  filter: drop-shadow(0 0 8px #ffb648);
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
/* Cut-outs keep their plate size; the script scales them with the plate and moves them by transform only. */
.lift,
.energy {
  position: absolute;
  left: 0;
  top: 0;
  max-width: none;
  will-change: transform, opacity;
}
.fragment {
  filter: drop-shadow(0 0 3px #ffb850);
}
.plane {
  filter: drop-shadow(0 6px 8px #5a2a0a55);
}
/* Blue energy of Dooma gathering round the fragment as it nears the board. */
.energy {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: radial-gradient(circle, #7fe3ff 0, #1aa3ff66 38%, transparent 70%);
}
</style>
