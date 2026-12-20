<script setup lang="ts">
const { t, link, switchPath, other } = useLocale()
const route = useRoute()
const journeyHash = useJourneyHash()
const home = computed(() => basePath(route.path) === '/' && !route.meta.notFound)
// On the homepage the language switch keeps the chapter on screen.
const switchTo = computed(() => switchPath.value + (home.value ? journeyHash.value : ''))
// The router ignores a link to the page it is already on: bring the visitor back to Origin.
const toOrigin = () => home.value && window.scrollTo({ top: 0 })

const open = ref(false)
const button = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)

const { cards } = useNews()
const items = computed(() => [
  { to: link('/games/'), label: t.value.nav.games, base: '/games/' },
  { to: link('/platforms/meepluna/'), label: t.value.nav.tabletop, base: '/platforms/meepluna/' },
  { to: link('/about/'), label: t.value.nav.about, base: '/about/' },
  // News appears with the first story.
  ...(cards.length ? [{ to: link('/news/'), label: t.value.nav.news, base: '/news/' }] : []),
  { to: link('/contact/'), label: t.value.nav.contact, base: '/contact/' },
])
const current = (base: string) => basePath(route.path).startsWith(base)

async function toggle(next = !open.value) {
  open.value = next
  if (next) {
    await nextTick()
    panel.value?.querySelector<HTMLElement>('a')?.focus()
  } else {
    button.value?.focus()
  }
}

function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') toggle(false)
  // Keep Tab inside the open menu (button + panel links).
  if (e.key === 'Tab' && panel.value && button.value) {
    const nodes = [button.value, ...panel.value.querySelectorAll<HTMLElement>('a')]
    const i = nodes.indexOf(document.activeElement as HTMLElement)
    const next = e.shiftKey ? (i <= 0 ? nodes.length - 1 : i - 1) : (i + 1) % nodes.length
    e.preventDefault()
    nodes[next]?.focus()
  }
}

watch(
  () => route.fullPath,
  () => (open.value = false),
)
watch(open, (v) => import.meta.client && document.documentElement.classList.toggle('menu-open', v))
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.documentElement.classList.remove('menu-open')
})
</script>

<template>
  <header class="header" :class="{ open, home }">
    <NuxtLink :to="link('/')" class="identity" @click="toOrigin">
      <img src="/media/studio/oar-nova-logo-192.webp" width="192" height="192" alt="" class="mark" />
      <span class="word" lang="en">
        <b>OAR NOVA</b>
        <span>Games Studio</span>
      </span>
    </NuxtLink>

    <nav class="nav" :aria-label="t.navLabel">
      <NuxtLink
        v-for="item in items"
        :key="item.base"
        :to="item.to"
        class="nav-link"
        :class="{ contact: item.base === '/contact/' }"
        :aria-current="current(item.base) ? 'page' : undefined"
      >
        {{ item.label }}
      </NuxtLink>
    </nav>

    <div class="actions">
      <NuxtLink :to="switchTo" class="lang" :hreflang="other" :lang="other" :title="t.switchLabel">
        {{ t.switchTo }}
      </NuxtLink>
      <button
        ref="button"
        type="button"
        class="menu-btn"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? t.menuClose : t.menuOpen"
        @click="toggle()"
      >
        <span class="bars" aria-hidden="true"><i /><i /></span>
      </button>
    </div>

    <div id="mobile-menu" ref="panel" class="panel" :hidden="!open">
      <nav :aria-label="t.menu">
        <NuxtLink v-for="item in items" :key="item.base" :to="item.to" class="panel-link" :aria-current="current(item.base) ? 'page' : undefined">
          <span class="h-section">{{ item.label }}</span>
        </NuxtLink>
      </nav>
      <p class="meta panel-foot">{{ t.spark }}</p>
    </div>
  </header>
</template>

<style scoped>
/* Dense enough for AA contrast over the light YariZan scene. */
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: clamp(16px, 2vw, 32px);
  padding-inline: var(--gutter);
  background: rgb(7 11 18 / 0.95);
  border-bottom: 1px solid var(--color-line);
}
.header.open {
  background: var(--color-ink);
}
.identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  margin-inline-end: auto;
}
.mark {
  width: 46px;
  height: 46px;
}
.word {
  display: flex;
  flex-direction: column;
  line-height: 1;
  direction: ltr;
  white-space: nowrap;
}
.word b {
  font-stretch: 78%;
  font-weight: 800;
  font-size: 16px;
  letter-spacing: 0.06em;
}
.word span {
  margin-top: 5px;
  font-size: 12px;
  color: var(--color-mute);
}
/* Smallest phones: keep the wordmark on one line; the mark carries the rest. */
@media (max-width: 359px) {
  .word span {
    display: none;
  }
  .word b {
    font-size: 14px;
  }
}
.nav {
  display: flex;
  align-items: center;
  gap: clamp(18px, 2.3vw, 38px);
}
.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  transition: color 0.25s;
}
.nav-link:hover {
  color: var(--color-gold);
}
/* Active page: a small spark under the word. */
.nav-link[aria-current='page']:not(.contact)::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 3px;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  border-radius: 50%;
  background: var(--color-gold);
  box-shadow: 0 0 10px 2px rgb(236 192 122 / 0.55);
}
.contact {
  padding-inline: 20px;
  border: 1px solid rgb(236 192 122 / 0.55);
  border-radius: 24px;
}
.contact[aria-current='page'] {
  border-color: var(--color-gold);
  color: var(--color-gold);
}
.actions {
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
}
/* Same width in both languages, so the bar does not move when the language changes. */
.lang {
  display: inline-grid;
  place-items: center;
  width: 76px;
  min-height: 44px;
  font-size: 15px;
  font-weight: 600;
  transition: color 0.25s;
}
/* English pages show «فارسی» in a system Persian face: loading the 46 KB Vazirmatn subset
   for five letters would compete with the hero font on every English first visit. */
.lang[lang='fa'] {
  font-family: Tahoma, 'Segoe UI', system-ui, sans-serif;
}
.lang[lang='en'] {
  font-family: var(--font-sans);
}
.lang:hover {
  color: var(--color-gold);
}
.menu-btn {
  display: none;
  width: 48px;
  height: 48px;
  border: 1px solid var(--color-line);
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}
.bars {
  display: grid;
  gap: 7px;
  width: 20px;
  margin: auto;
}
.bars i {
  display: block;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.45s var(--ease-out-expo);
}
.open .bars i:first-child {
  transform: translateY(4.25px) rotate(45deg);
}
.open .bars i:last-child {
  transform: translateY(-4.25px) rotate(-45deg);
}
.panel {
  position: fixed;
  inset: var(--header-h) 0 0;
  background: var(--color-ink);
  padding: 24px var(--gutter) 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  overflow-y: auto;
}
.panel[hidden] {
  display: none;
}
.panel-link {
  display: flex;
  align-items: center;
  min-height: 64px;
  padding-block: 10px;
  border-bottom: 1px solid var(--color-line);
}
.panel-link[aria-current='page'] {
  color: var(--color-gold);
}
.panel-foot {
  color: var(--color-mute);
}

@media (max-width: 899px) {
  .nav {
    display: none;
  }
  .menu-btn {
    display: block;
  }
}
@media (max-width: 767px) {
  .mark {
    width: 40px;
    height: 40px;
  }
}
/* Short landscape screens keep their height for the content. */
@media (max-height: 480px) {
  .header:not(.open) {
    position: relative;
  }
}
</style>

<style>
html.menu-open {
  overflow: hidden;
}
</style>
