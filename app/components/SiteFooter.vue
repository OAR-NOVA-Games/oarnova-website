<script setup lang="ts">
import { contact, gameList } from '~/content/games'
import { products } from '~/content/products'

const { t, link, locale, num, switchPath, other } = useLocale()
const { cards } = useNews()
const year = 2026
</script>

<template>
  <footer class="footer surface">
    <div class="wrap top">
      <div class="sign">
        <img src="/media/studio/oar-nova-logo-512.webp" width="512" height="512" alt="OAR NOVA Games" lang="en" loading="lazy" class="logo" />
        <p class="h-item">{{ t.spark }}</p>
      </div>
      <nav class="col" :aria-label="t.footer.games">
        <h2 class="meta">{{ t.footer.games }}</h2>
        <NuxtLink v-for="g in gameList" :key="g.slug" :to="link(`/games/${g.slug}/`)">{{ g.name[locale] }}</NuxtLink>
        <h2 class="meta second">{{ t.footer.platform }}</h2>
        <NuxtLink :to="link(products.meepluna.showcase!)">{{ t.home.meepluna.name }}</NuxtLink>
      </nav>
      <nav class="col" :aria-label="t.footer.studio">
        <h2 class="meta">{{ t.footer.studio }}</h2>
        <NuxtLink :to="link('/about/')">{{ t.home.studio.link }}</NuxtLink>
        <NuxtLink v-if="cards.length" :to="link('/news/')">{{ t.nav.news }}</NuxtLink>
        <NuxtLink :to="link('/contact/')">{{ t.nav.contact }}</NuxtLink>
      </nav>
      <div class="col write">
        <h2 class="meta">{{ t.footer.write }}</h2>
        <a :href="`mailto:${contact.info}`" dir="ltr" lang="en">{{ contact.info }}</a>
        <a :href="`mailto:${contact.support}`" dir="ltr" lang="en">{{ contact.support }}</a>
        <a :href="`tel:${contact.phone}`" dir="ltr">{{ num(contact.phoneDisplay) }}</a>
      </div>
      <div class="parent">
        <GroupMark />
      </div>
    </div>
    <div class="wrap bottom meta">
      <span>© {{ num(year) }} {{ t.footer.rights }}</span>
      <NuxtLink :to="switchPath" :hreflang="other" :lang="other" :title="t.switchLabel" class="lang">{{ t.switchTo }}</NuxtLink>
      <a href="#main">{{ t.footer.top }} <span aria-hidden="true">↑</span></a>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  --bg: #04070d;
  border-top: 1px solid var(--rule);
}
.top {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
  gap: 48px 40px;
  padding-block: clamp(56px, 6vw, 96px) 48px;
}
.sign {
  display: grid;
  gap: 20px;
  align-content: start;
}
.sign p {
  max-width: 12em;
}
.logo {
  width: 120px;
  height: 120px;
}
.col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.col h2 {
  color: var(--color-mute);
  margin-bottom: 6px;
}
.col .second {
  margin-top: 18px;
}
.col a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  font-weight: 550;
  transition: color 0.25s;
}
.col a[lang='en'] {
  font-family: var(--font-sans);
}
.footer a:hover {
  color: var(--color-gold);
}
.parent {
  grid-column: 1 / -1;
  padding-top: 32px;
  border-top: 1px solid var(--rule);
}
.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 32px;
  padding-bottom: 24px;
  color: var(--color-mute);
}
.bottom span:first-child {
  margin-inline-end: auto;
}
.bottom a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.lang[lang='fa'] {
  font-family: Tahoma, 'Segoe UI', system-ui, sans-serif;
}
@media (max-width: 1023px) {
  .top {
    grid-template-columns: 1fr 1fr;
  }
  .sign {
    grid-column: 1 / -1;
  }
}
@media (max-width: 480px) {
  .top {
    gap: 36px 16px;
  }
  .write {
    grid-column: 1 / -1;
  }
}
</style>
