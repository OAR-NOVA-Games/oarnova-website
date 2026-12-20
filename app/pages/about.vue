<script setup lang="ts">
const { t, link, locale } = useLocale()
const root = ref<HTMLElement | null>(null)
useReveal(root)
useSeo(() => ({ title: t.value.seo.about.title, description: t.value.seo.about.description, path: '/about/' }))
</script>

<template>
  <div ref="root">
    <header class="opening">
      <div class="wrap">
        <div class="copy">
          <h1 class="h-page" data-intro>{{ t.about.title }}</h1>
          <p class="lede" data-intro>{{ t.about.intro }}</p>
        </div>
        <img
          class="emblem"
          src="/media/studio/oar-nova-logo-1024.webp"
          srcset="/media/studio/oar-nova-logo-512.webp 512w, /media/studio/oar-nova-logo-1024.webp 1024w"
          sizes="(max-width: 900px) 260px, 34vw"
          width="1024"
          height="1024"
          alt="OAR NOVA Games"
          lang="en"
          fetchpriority="high"
          data-intro
        />
      </div>
    </header>

    <section class="wrap band origin" aria-labelledby="origin-title">
      <h2 id="origin-title" class="h-section" data-reveal>{{ t.about.originTitle }}</h2>
      <div class="origin-text" data-reveal>
        <p class="lede">{{ t.about.origin[0] }}</p>
        <p class="prose">{{ t.about.origin[1] }}</p>
        <NuxtLink :to="link('/games/')" class="text-link">{{ t.about.workLink }}</NuxtLink>
      </div>
    </section>

    <section class="process surface" aria-labelledby="process-title">
      <div class="wrap band">
        <div class="process-head" data-reveal>
          <h2 id="process-title" class="h-section">{{ t.about.processTitle }}</h2>
          <p class="lede">{{ t.about.processIntro }}</p>
        </div>
        <ol>
          <li v-for="(s, i) in t.about.process" :key="i" data-reveal>
            <svg viewBox="0 0 240 150" aria-hidden="true">
              <!-- idea: one spark, one sentence -->
              <template v-if="i === 0">
                <path class="thin" d="M20 120h200M20 132h120" />
                <path d="M120 18q5 37 42 42q-37 5-42 42q-5-37-42-42q37-5 42-42z" />
              </template>
              <!-- smallest version: nine cells, two marks, a question -->
              <template v-else-if="i === 1">
                <path class="thin" d="M100 15v120M140 15v120M60 55h120M60 95h120" />
                <path d="M69 24l22 22m0-22l-22 22" />
                <circle cx="120" cy="75" r="12" />
                <path d="M152 108q1-10 9-10t9 8q0 6-9 10v4m0 7v1" />
              </template>
              <!-- playtest: a book of pictures, one of them chosen -->
              <template v-else>
                <path d="M120 32C100 18 60 18 34 26V122C60 114 100 116 120 130C140 116 180 114 206 122V26C180 18 140 18 120 32V130" />
                <path class="thin" d="M50 42h24v24H50zM84 42h24v24H84zM50 78h24v24H50zM84 80h24v24H84zM166 42h24v24h-24zM132 80h24v24h-24zM166 78h24v24h-24z" />
                <rect class="picked" x="132" y="42" width="24" height="24" />
              </template>
            </svg>
            <h3 class="h-item">{{ s.title }}</h3>
            <p>{{ s.body }}</p>
            <p class="meta example">{{ s.example }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section id="group" class="parent" aria-labelledby="group-title">
      <div class="wrap band">
        <div class="lockup" data-reveal>
          <img v-if="locale === 'fa'" src="/media/group/fa-horizontal.svg" width="1566" height="321" alt="" loading="lazy" />
          <img v-else src="/media/group/horizontal.svg" width="1576" height="321" alt="" loading="lazy" />
        </div>
        <div data-reveal>
          <h2 id="group-title" class="h-item">{{ t.about.groupTitle }}</h2>
          <p class="lede">{{ t.about.group }}</p>
        </div>
      </div>
    </section>

    <section class="wrap band cta" aria-labelledby="cta-title">
      <h2 id="cta-title" class="h-section" data-reveal>{{ t.about.ctaTitle }}</h2>
      <div data-reveal>
        <p class="lede">{{ t.about.ctaBody }}</p>
        <NuxtLink :to="link('/contact/#business')" class="act primary">{{ t.about.cta }}</NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.opening {
  overflow: hidden;
  background: radial-gradient(ellipse 60% 90% at var(--x, 78%) 45%, #3a2a1a, transparent 70%), var(--color-ink);
}
html[dir='rtl'] .opening {
  --x: 22%;
}
.opening .wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 90px);
  align-items: center;
  min-height: min(calc(100svh - var(--header-h)), 820px);
  padding-block: 56px;
}
.copy {
  display: grid;
  gap: 28px;
}
.emblem {
  width: min(100%, 540px);
  justify-self: center;
}
.origin,
.cta {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 32px clamp(40px, 7vw, 130px);
}
.origin-text,
.cta > div {
  display: grid;
  gap: 22px;
  justify-items: start;
}
.process {
  --bg: var(--color-ink-2);
}
.process-head {
  display: grid;
  gap: 16px;
}
ol {
  list-style: none;
  margin: clamp(40px, 5vw, 80px) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(32px, 5vw, 90px);
}
li {
  display: grid;
  gap: 12px;
  align-content: start;
}
li p {
  color: var(--soft);
}
li .example {
  padding-top: 12px;
  border-top: 1px solid var(--rule);
  color: var(--tone);
}
svg {
  width: min(100%, 260px);
  margin-bottom: 12px;
}
svg * {
  fill: none;
  stroke: var(--tone);
  stroke-width: 2.4;
  stroke-linejoin: round;
  stroke-linecap: round;
}
svg .thin {
  stroke-width: 1.4;
  stroke-opacity: 0.55;
}
svg .picked {
  fill: var(--tone);
}
/* The parent's own colours, only here and in the footer lockup. */
.parent {
  background: #081324;
  color: #f9f4e9;
  --soft: #d9d3c5;
}
.parent .wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 40px clamp(40px, 7vw, 130px);
  align-items: center;
}
.lockup img {
  width: min(100%, 520px);
}
.parent h2 {
  margin-bottom: 14px;
  color: #e9c47e;
}
@media (max-width: 900px) {
  .opening .wrap,
  .origin,
  .cta,
  ol,
  .parent .wrap {
    grid-template-columns: 1fr;
  }
  .emblem {
    width: 260px;
    justify-self: start;
    order: -1;
  }
  .opening .wrap {
    min-height: 0;
  }
}
</style>
