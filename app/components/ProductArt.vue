<script setup lang="ts">
import type { ProductKey } from '~/content/products'

// The picture of a product wherever it appears outside the journey. Dooma is drawn by the browser; the YariZan and
// Meepluna plates are provisional (docs/ASSET-PROVENANCE.md) and are replaced here, in one place.
const props = defineProps<{ product: ProductKey; eager?: boolean; sizes?: string }>()
const art = {
  chista: { base: '/media/chista/night-', widths: [960, 1920], width: 1920, height: 1080 },
  yarizan: { base: '/media/journey/yarizan-', widths: [960, 1672], width: 1672, height: 941 },
  meepluna: { base: '/media/journey/meepluna-', widths: [960, 1672], width: 1672, height: 941 },
}
const image = computed(() => (props.product === 'dooma' ? null : art[props.product]))
const srcset = computed(() => image.value?.widths.map((w) => `${image.value!.base}${w}.webp ${w}w`).join(', '))
const sizes = computed(() => props.sizes ?? '(max-width: 900px) 130vw, 100vw')
// The first picture of a page is fetched before CSS and fonts are parsed.
if (props.eager && image.value)
  useHead(() => ({
    link: [
      { key: 'product-art', rel: 'preload' as const, as: 'image' as const, fetchpriority: 'high' as const, imagesrcset: srcset.value, imagesizes: sizes.value },
    ],
  }))
</script>

<template>
  <div class="product-art" :class="product" aria-hidden="true">
    <JourneyBoard v-if="!image" />
    <img
      v-else
      :src="`${image.base}${image.widths[1]}.webp`"
      :srcset="srcset"
      :sizes="sizes"
      :width="image.width"
      :height="image.height"
      alt=""
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
    />
  </div>
</template>

<style scoped>
/* No specificity: the page decides where the picture goes. */
:where(.product-art) {
  position: relative;
}
.product-art {
  overflow: hidden;
}
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 20% center;
}
.chista img {
  object-position: 55% center;
}
.dooma {
  background: radial-gradient(ellipse at 50% 48%, #104779, #041629 52%, transparent 74%);
}
.dooma :deep(.space) {
  --size: min(74%, 460px);
  left: 50%;
  top: 50%;
  height: auto;
  aspect-ratio: 1;
}
</style>
