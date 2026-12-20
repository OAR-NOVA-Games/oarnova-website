<script setup lang="ts">
import { productActions, type ActionId, type Product } from '~/content/products'

// Calls to action of one product, resolved from content/products.ts: destinations that do not exist yet are not rendered.
const props = defineProps<{ product: Product; name: string; only?: ActionId[] }>()
const { t, link } = useLocale()
const actions = computed(() => productActions(props.product).filter((a) => !props.only || props.only.includes(a.id)))
const label = (id: ActionId) => (id === 'discover' ? `${t.value.home.discover} ${props.name}` : t.value.home.actions[id])
</script>

<template>
  <div v-if="actions.length || $slots.default" class="actions">
    <template v-for="(a, i) in actions" :key="a.id">
      <a
        v-if="a.external"
        :href="a.href"
        class="act"
        :class="{ primary: i === 0 }"
        target="_blank"
        rel="noopener"
        :data-game-url="a.id === 'website' ? product.key : undefined"
        :data-action="a.id"
        >{{ label(a.id) }}<span class="sr-only"> ({{ t.opensNewTab }})</span><span aria-hidden="true">↗</span></a
      >
      <NuxtLink v-else :to="link(a.href)" class="act" :class="{ primary: i === 0 }" :data-action="a.id">{{ label(a.id) }}</NuxtLink>
    </template>
    <slot />
  </div>
</template>
