<script setup lang="ts">
// The studio's own drawing: one continuous gold line through a board, a star, an open book and a meeple, with its
// reflection. Original vector art; complete without JavaScript, drawn once on scroll otherwise.
const root = ref<HTMLElement | null>(null)
const line =
  'M0 400H50V250H200V400H50H100V250H150V400H200V350H50V300H200V250C200 130 236 90 284 90Q322 82 330 44Q338 82 376 90Q338 98 330 136Q322 98 284 90Q322 98 330 136V290C300 262 260 262 236 276V372C262 358 302 360 330 384C358 360 398 358 424 372V276C400 262 360 262 330 290V384C358 360 398 358 424 372V400H470C478 370 496 345 500 330C470 330 456 318 458 306C462 292 500 290 512 284C500 262 506 232 536 232C566 232 572 262 560 284C572 290 610 292 614 306C616 318 602 330 572 330C576 345 594 370 602 400H556C552 386 544 372 536 366C528 372 520 386 516 400H470H700'

useMotion(root, ({ gsap }) => {
  gsap
    .timeline({ scrollTrigger: { trigger: root.value, start: 'top 75%', once: true } })
    .fromTo('.draw', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.2, ease: 'power2.inOut' })
    .fromTo('.detail', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.2)
})
</script>

<template>
  <div ref="root" class="line" aria-hidden="true">
    <svg viewBox="0 0 700 560">
      <defs>
        <linearGradient id="sl-gold" x1="0" x2="1">
          <stop offset="0" stop-color="#ecc07a" stop-opacity="0" />
          <stop offset=".1" stop-color="#ecc07a" />
          <stop offset=".5" stop-color="#fff0cf" />
          <stop offset=".9" stop-color="#ecc07a" />
          <stop offset="1" stop-color="#ecc07a" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="sl-fade" x1="0" y1="400" x2="0" y2="560" gradientUnits="userSpaceOnUse">
          <stop stop-color="#fff" stop-opacity=".34" />
          <stop offset="1" stop-color="#fff" stop-opacity="0" />
        </linearGradient>
        <mask id="sl-mask" maskUnits="userSpaceOnUse" x="0" y="400" width="700" height="160">
          <rect y="400" width="700" height="160" fill="url(#sl-fade)" />
        </mask>
      </defs>
      <g class="detail">
        <path d="M112 312l26 26m0-26l-26 26M62 362l26 26m0-26l-26 26" />
        <circle cx="75" cy="275" r="14" />
        <circle cx="175" cy="325" r="14" />
        <path
          d="M252 290h20v16h-20zM286 290h20v16h-20zM252 326h20v16h-20zM286 328h20v16h-20zM354 290h20v16h-20zM388 290h20v16h-20zM354 328h20v16h-20zM388 326h20v16h-20z"
        />
      </g>
      <path class="draw" pathLength="1" :d="line" stroke="url(#sl-gold)" />
      <g mask="url(#sl-mask)">
        <path class="draw" pathLength="1" :d="line" stroke="#ecc07a" transform="matrix(1 0 0 -.55 0 622)" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
svg {
  width: 100%;
  overflow: visible;
}
path,
circle {
  fill: none;
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.detail {
  stroke: #ecc07a;
  stroke-opacity: 0.55;
}
.detail > * {
  stroke-width: 1.4;
}
.draw {
  stroke-dasharray: 1;
}
</style>
