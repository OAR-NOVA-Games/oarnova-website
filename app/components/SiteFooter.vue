<script setup lang="ts">
import { contact, gameList, social } from '~/content/games'
import { products } from '~/content/products'

const { t, link, locale, num, switchPath, other } = useLocale()
const { cards } = useNews()
const year = 2026
</script>

<template>
  <footer class="footer surface">
    <!-- The closing scene: the orbit of the journey rises once more and ends in the spark everything started with. -->
    <div class="finale">
      <div class="arc">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="orbit-line">
              <stop offset="0" stop-color="#ecc07a" stop-opacity="0" />
              <stop offset="0.5" stop-color="#ecc07a" stop-opacity="0.55" />
              <stop offset="1" stop-color="#ffe6b8" />
            </linearGradient>
          </defs>
          <path d="M0 97 C34 97 72 84 84 30" stroke="url(#orbit-line)" />
        </svg>
        <a href="#main" class="spark">
          <svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11C.8-2.6 2.6-.8 11 0 2.6.8.8 2.6 0 11-.8 2.6-2.6.8-11 0-2.6-.8-.8-2.6 0-11Z" /></svg>
          <span class="meta">{{ t.footer.top }}</span>
        </a>
      </div>
      <p class="wrap h-section">{{ t.footer.headline }}</p>
    </div>

    <div class="wrap columns">
      <div class="sign">
        <img src="/media/studio/oar-nova-logo-512.webp" width="512" height="512" alt="OAR NOVA Games" lang="en" loading="lazy" class="logo" />
        <p>{{ t.footer.intro }}</p>
        <nav v-if="social.length" class="social" :aria-label="t.footer.social">
          <a v-for="s in social" :key="s.url" :href="s.url" target="_blank" rel="noopener" lang="en">
            {{ s.name }}<span class="sr-only" :lang="locale"> ({{ t.opensNewTab }})</span>
          </a>
        </nav>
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
        <h2 class="meta">{{ t.home.contact.business }}</h2>
        <a :href="`mailto:${contact.info}`" dir="ltr" lang="en">{{ contact.info }}</a>
        <a :href="`tel:${contact.phone}`" dir="ltr">{{ num(contact.phoneDisplay) }}</a>
        <h2 class="meta second">{{ t.home.contact.support }}</h2>
        <a :href="`mailto:${contact.support}`" dir="ltr" lang="en">{{ contact.support }}</a>
      </div>
    </div>

    <div class="wrap parent">
      <GroupMark />
    </div>

    <div class="wrap bottom meta">
      <span>© {{ num(year) }} {{ t.footer.rights }}</span>
      <nav :aria-label="t.footer.legal">
        <NuxtLink :to="link('/contact/#privacy')">{{ t.footer.privacy }}</NuxtLink>
        <a :href="products.yarizan.store!.legal" target="_blank" rel="noopener">
          {{ t.footer.yarizanLegal }}
          <small v-if="locale === 'en'">{{ t.home.persian.other }}</small>
          <span aria-hidden="true">↗</span><span class="sr-only"> ({{ t.opensNewTab }})</span>
        </a>
      </nav>
      <NuxtLink :to="switchPath" :hreflang="other" :lang="other" :title="t.switchLabel" class="lang">{{ t.switchTo }}</NuxtLink>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  --bg: #030610;
  --rule: rgb(236 192 122 / 0.16);
  position: relative;
  isolation: isolate;
  overflow: clip;
  background: linear-gradient(var(--color-ink), #050b1c 420px, var(--bg));
}
/* A still sky: one repeated tile of faint stars. */
.footer::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(circle at 18% 22%, #fff9 0 0.7px, transparent 1.2px), radial-gradient(circle at 71% 12%, #ffe0a999 0 0.9px, transparent 1.5px),
    radial-gradient(circle at 44% 63%, #fff6 0 0.6px, transparent 1.1px), radial-gradient(circle at 88% 78%, #bcd2ff80 0 0.8px, transparent 1.3px),
    radial-gradient(circle at 7% 88%, #fff5 0 0.6px, transparent 1.1px);
  background-size: 420px 360px;
  mask-image: linear-gradient(transparent, #000 30%, transparent 85%);
}
.finale {
  position: relative;
  display: flex;
  align-items: center;
  min-height: clamp(380px, 36vw, 600px);
}
.finale .h-section {
  width: 62%;
  padding-inline-end: 0;
  font-size: clamp(38px, 5.4vw, 96px);
}
html[lang='fa'] .finale .h-section {
  font-size: clamp(32px, 4.2vw, 72px);
}
.arc {
  position: absolute;
  inset: 0;
}
.arc > svg {
  width: 100%;
  height: 100%;
}
.arc > svg path {
  fill: none;
  stroke-width: 1.75px;
  vector-effect: non-scaling-stroke;
}
/* The line always rises away from the headline. */
html[dir='rtl'] .arc > svg {
  scale: -1 1;
}
.spark {
  position: absolute;
  top: 30%;
  inset-inline-start: 84%;
  width: 72px;
  height: 72px;
  margin: -36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle, #ffe6b859, #ecc07a1f 45%, transparent 70%);
}
.spark svg {
  width: 34px;
  fill: #fff1d2;
  transition: transform 0.6s var(--ease-out-expo);
}
.spark:is(:hover, :focus-visible) svg {
  transform: scale(1.35) rotate(90deg);
}
.spark span {
  position: absolute;
  bottom: 100%;
  white-space: nowrap;
  color: #ffe6b8;
}
/* Where the browser can tie it to scrolling, the orbit draws itself as the footer arrives. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .arc > svg {
      animation: orbit linear both;
      animation-timeline: view();
      animation-range: entry 20% entry 100%;
    }
  }
}
@keyframes orbit {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0);
  }
}

.columns {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1.3fr;
  gap: 48px 40px;
  padding-block: clamp(40px, 4vw, 64px) clamp(48px, 5vw, 80px);
}
.sign {
  display: grid;
  gap: 18px;
  align-content: start;
  color: var(--soft);
}
.sign p {
  max-width: 24em;
}
.logo {
  width: 112px;
  height: 112px;
}
.social {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
}
.col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.col h2 {
  color: var(--color-mute);
  margin-bottom: 4px;
}
.col .second {
  margin-top: 18px;
}
.col a,
.social a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  font-weight: 550;
  transition: color 0.25s;
}
.col a[lang='en'] {
  font-family: var(--font-sans);
}
:is(.col, .bottom, .social) a:hover {
  color: var(--color-gold);
}
.parent {
  position: relative;
  padding-block: 34px 30px;
}
.parent::before {
  content: '';
  position: absolute;
  inset: 0 var(--gutter) auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, #e9c47e66 20% 80%, transparent);
}
.bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 32px;
  padding-bottom: 24px;
  color: var(--color-mute);
}
.bottom nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
}
.bottom a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.bottom small {
  font-size: inherit;
  font-weight: 400;
}
.lang[lang='fa'] {
  font-family: Tahoma, 'Segoe UI', system-ui, sans-serif;
}
@media (max-width: 1023px) {
  .columns {
    grid-template-columns: 1fr 1fr;
  }
  .sign {
    grid-column: 1 / -1;
  }
}
@media (max-width: 767px) {
  .finale {
    align-items: flex-start;
    min-height: 440px;
    padding-top: 72px;
  }
  .finale .h-section {
    width: auto;
    padding-inline-end: var(--gutter);
  }
  .arc {
    top: 200px;
  }
}
@media (max-width: 480px) {
  .columns {
    gap: 36px 16px;
  }
  .write {
    grid-column: 1 / -1;
  }
}
</style>
