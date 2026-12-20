<script setup lang="ts">
import { contact } from '~/content/games'
import { products } from '~/content/products'

const { t, num, locale } = useLocale()
const { copied, copy } = useCopy()
const root = ref<HTMLElement | null>(null)
useReveal(root)
useSeo(() => ({ title: t.value.seo.contact.title, description: t.value.seo.contact.description, path: '/contact/' }))

const paths = computed(() => [
  { key: 'business', title: t.value.contact.business, body: t.value.contact.businessBody, mail: contact.info },
  { key: 'support', title: t.value.contact.support, body: t.value.contact.supportBody, mail: contact.support },
])
</script>

<template>
  <div ref="root" class="page">
    <header class="intro wrap">
      <h1 class="h-page" data-intro>{{ t.contact.title }}</h1>
      <p class="lede" data-intro>{{ t.contact.intro }}</p>
    </header>

    <div class="paths wrap">
      <section v-for="p in paths" :id="p.key" :key="p.key" class="path" :aria-labelledby="`${p.key}-title`" data-intro>
        <h2 :id="`${p.key}-title`" class="h-section">{{ p.title }}</h2>
        <p class="prose">{{ p.body }}</p>
        <div class="line">
          <a :href="`mailto:${p.mail}`" class="address" dir="ltr" lang="en">{{ p.mail }}</a>
          <button type="button" class="act" :aria-label="`${t.contact.copyMail}: ${p.mail}`" @click="copy(p.mail)">
            {{ copied === p.mail ? t.contact.copied : t.contact.copy }}
          </button>
        </div>
        <div v-if="p.key === 'business'" class="extra">
          <p>{{ t.contact.phone }}</p>
          <div class="line">
            <a :href="`tel:${contact.phone}`" class="address" dir="ltr">{{ num(contact.phoneDisplay) }}</a>
            <button type="button" class="act" :aria-label="t.contact.copyPhone" @click="copy(contact.phone)">
              {{ copied === contact.phone ? t.contact.copied : t.contact.copy }}
            </button>
          </div>
        </div>
        <div v-else class="extra">
          <p>{{ t.contact.help }}</p>
          <a :href="products.yarizan.store!.support" class="text-link" target="_blank" rel="noopener"
            >{{ t.home.actions.support }}<span class="sr-only"> ({{ t.opensNewTab }})</span> <span aria-hidden="true">↗</span></a
          >
          <span v-if="locale !== 'fa'" class="meta">{{ t.home.persian.other }}</span>
        </div>
      </section>
    </div>
    <p id="privacy" class="wrap privacy meta">{{ t.contact.privacy }}</p>
    <span class="sr-only" role="status" aria-live="polite">{{ copied ? t.contact.copied : '' }}</span>
  </div>
</template>

<style scoped>
.page {
  background: radial-gradient(ellipse 70% 60% at 50% 0, #2a2118, transparent 75%);
}
.intro {
  display: grid;
  gap: 24px;
  padding-block: clamp(64px, 8vw, 130px) clamp(48px, 5vw, 80px);
}
.paths {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.path {
  display: grid;
  grid-template-rows: auto auto auto 1fr;
  gap: 18px;
  align-content: start;
  padding-block: clamp(28px, 4vw, 64px);
  border-top: 1px solid var(--rule);
}
.path:first-child {
  padding-inline-end: clamp(24px, 4vw, 80px);
}
.path:last-child {
  padding-inline-start: clamp(24px, 4vw, 80px);
  border-inline-start: 1px solid var(--rule);
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
}
.address {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  font-size: clamp(20px, 2vw, 32px);
  font-weight: 700;
  overflow-wrap: anywhere;
}
.address[lang='en'] {
  font-family: var(--font-sans);
  font-stretch: 85%;
}
.address:hover {
  color: var(--tone);
}
.line .act {
  min-width: 92px;
  align-items: center;
}
.extra {
  align-self: end;
  display: grid;
  gap: 6px;
  justify-items: start;
  padding-top: 22px;
  color: var(--soft);
}
.extra .address,
.extra .text-link,
.extra .act {
  color: var(--fg);
}
.privacy {
  padding-block: 24px clamp(56px, 6vw, 96px);
  color: var(--color-mute);
}
@media (max-width: 800px) {
  .paths,
  .path {
    grid-template-columns: minmax(0, 1fr);
  }
  .path:first-child,
  .path:last-child {
    padding-inline: 0;
    border-inline-start: 0;
  }
}
</style>
