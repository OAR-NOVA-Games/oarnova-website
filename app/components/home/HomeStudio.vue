<script setup lang="ts">
// The calm after Nova: the last gold arc becomes a horizon, and the page scrolls normally from here on.
const { t, link } = useLocale()
const root = ref<HTMLElement | null>(null)
useReveal(root)
// Nova's last orbit settles into the horizon.
useMotion(root, ({ gsap, root: el }) => {
  gsap.fromTo(
    '.horizon',
    { scaleY: 2.4, opacity: 0.25 },
    { scaleY: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: true } },
  )
})
// The section is the link target (its horizon should show); focus goes on to the heading.
const title = ref<HTMLElement | null>(null)
</script>

<template>
  <section id="studio" ref="root" class="studio surface" tabindex="-1" aria-labelledby="studio-title" @focus.self="title?.focus({ preventScroll: true })">
    <i class="horizon" aria-hidden="true" />
    <div class="grid wrap band">
      <div class="text" data-reveal>
        <h2 id="studio-title" ref="title" tabindex="-1" class="h-section">{{ t.home.studio.title }}</h2>
        <p class="lede">{{ t.home.studio.lead }}</p>
        <p class="prose">{{ t.home.studio.body }}</p>
        <NuxtLink :to="link('/about/')" class="text-link">{{ t.home.studio.link }}</NuxtLink>
        <NuxtLink :to="link('/about/#group')" class="meta signature">{{ t.group }}</NuxtLink>
      </div>
      <figure class="drawing">
        <StudioLine />
        <figcaption class="meta">{{ t.home.studio.caption }}</figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.studio {
  position: relative;
  overflow: clip;
  background: linear-gradient(#03060f, var(--bg) 420px);
}
.studio:focus,
h2:focus {
  outline: none;
}
.horizon {
  position: absolute;
  left: 50%;
  top: 34px;
  width: max(150vw, 1500px);
  aspect-ratio: 3.2;
  translate: -50% 0;
  border-radius: 50%;
  transform-origin: top;
  border-top: 1.5px solid #ecc07a;
  background: radial-gradient(ellipse 34% 30% at 50% 0, #ecc07a2e, transparent);
  mask-image: linear-gradient(90deg, transparent 18%, #000 50%, transparent 82%);
}
.grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(40px, 7vw, 130px);
  align-items: center;
  padding-top: clamp(130px, 13vw, 220px);
}
.text {
  display: grid;
  gap: 22px;
  justify-items: start;
}
.signature {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #e9c47e;
}
.signature:hover {
  text-decoration: underline;
  text-underline-offset: 0.35em;
}
figure {
  margin: 0;
}
figcaption {
  color: var(--color-mute);
  text-align: center;
}
@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
