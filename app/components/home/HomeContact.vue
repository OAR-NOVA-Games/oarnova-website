<script setup lang="ts">
import { contact } from '~/content/games'

// Two clear ways in: the same two that open the contact page.
const { t, link } = useLocale()
const root = ref<HTMLElement | null>(null)
useReveal(root)
const paths = computed(() => [
  { key: 'business', title: t.value.home.contact.business, body: t.value.home.contact.businessBody, mail: contact.info },
  { key: 'support', title: t.value.home.contact.support, body: t.value.home.contact.supportBody, mail: contact.support },
])
</script>

<template>
  <section id="contact" ref="root" class="contact surface" aria-labelledby="contact-title">
    <div class="wrap band">
      <div class="head" data-reveal>
        <h2 id="contact-title" class="h-section">{{ t.home.contact.title }}</h2>
        <p class="lede">{{ t.home.contact.body }}</p>
      </div>
      <div class="paths" data-reveal>
        <div v-for="p in paths" :key="p.key" class="path">
          <h3 class="h-item">
            <NuxtLink :to="link(`/contact/#${p.key}`)">{{ p.title }}</NuxtLink>
          </h3>
          <p class="prose">{{ p.body }}</p>
          <a :href="`mailto:${p.mail}`" class="text-link" dir="ltr" lang="en">{{ p.mail }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wrap {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(40px, 7vw, 130px);
}
.head {
  display: grid;
  gap: 18px;
  align-content: start;
}
.paths {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.path {
  display: grid;
  gap: 12px;
  align-content: start;
  justify-items: start;
  padding-inline: clamp(20px, 2.6vw, 48px);
  border-inline-start: 1px solid var(--rule);
}
.path h3 a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.path h3 a:hover {
  color: var(--tone);
}
.path .text-link {
  margin-top: 8px;
  font-family: var(--font-sans);
  font-size: 18px;
}
@media (max-width: 1023px) {
  .wrap {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 640px) {
  .paths {
    grid-template-columns: 1fr;
    gap: 36px;
  }
}
</style>
