<script setup lang="ts">
import { gameList } from '~/content/games'
import { products } from '~/content/products'

const { t, link, locale } = useLocale()
const root = ref<HTMLElement | null>(null)
useReveal(root)
useSeo(() => ({ title: t.value.seo.games.title, description: t.value.seo.games.description, path: '/games/' }))
</script>

<template>
  <div ref="root">
    <header class="intro wrap">
      <h1 class="h-page" data-intro>{{ t.games.title }}</h1>
      <p class="lede" data-intro>{{ t.games.intro }}</p>
    </header>

    <article v-for="(g, i) in gameList" :key="g.slug" class="row surface" :class="[`w-${g.slug}`, { flip: i % 2 }]">
      <ProductArt :product="g.slug" class="art" sizes="(max-width: 900px) 130vw, 100vw" />
      <div class="text" data-reveal>
        <span class="status-chip" :class="g.status">{{ t.status[g.status] }}</span>
        <h2 class="h-page name">
          <NuxtLink :to="link(`/games/${g.slug}/`)">{{ g.name[locale] }}</NuxtLink>
        </h2>
        <p class="h-item">{{ t.home.chapters[g.slug].tagline }}</p>
        <p class="prose">{{ t.home.chapters[g.slug].body }}</p>
        <ProductActions :product="products[g.slug]" :name="g.name[locale]" :only="g.slug === 'yarizan' ? ['get', 'learn', 'download', 'website'] : undefined" />
      </div>
    </article>

    <section class="platform surface w-meepluna" aria-labelledby="platform-title">
      <ProductArt product="meepluna" class="art" />
      <div class="wrap band">
        <div class="text" data-reveal>
          <p class="meta">{{ t.games.platformLabel }}</p>
          <h2 id="platform-title" class="h-page name">{{ t.home.meepluna.name }}</h2>
          <p class="lede">{{ t.home.meepluna.body }}</p>
          <ProductActions :product="products.meepluna" :name="t.home.meepluna.name" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.intro {
  display: grid;
  gap: 24px;
  padding-block: clamp(64px, 8vw, 130px) clamp(48px, 6vw, 96px);
}
.intro h1 {
  max-width: 12em;
}
.row {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  align-items: stretch;
}
.flip {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr);
}
.flip .art {
  order: 1;
}
.art {
  min-height: clamp(420px, 44vw, 720px);
}
.text {
  align-self: center;
  display: grid;
  gap: 16px;
  justify-items: start;
  padding: 56px var(--gutter);
}
.name a:hover {
  color: var(--tone);
}
.text .actions {
  margin-top: 10px;
}
.platform {
  position: relative;
  isolation: isolate;
}
.platform .art {
  position: absolute;
  inset: 0;
  min-height: 0;
  z-index: -1;
}
.platform .art :deep(img) {
  object-position: left center;
}
/* The empty side of the plate is physical, so the text column is too. */
.platform .text {
  width: min(44%, 620px);
  margin-left: 55%;
  padding: 0;
}
@media (max-width: 900px) {
  .row,
  .text {
    grid-template-columns: minmax(0, 1fr);
  }
  .flip .art {
    order: 0;
  }
  .art {
    min-height: 76vw;
  }
  .text {
    padding-block: 36px 64px;
  }
  .platform .art {
    position: relative;
    min-height: 76vw;
    z-index: 0;
    mask-image: linear-gradient(#000 70%, transparent);
  }
  .platform .band {
    padding-block: 0 64px;
  }
  .platform .text {
    width: auto;
    margin: 0;
  }
}
</style>
