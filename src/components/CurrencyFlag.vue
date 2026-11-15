<script setup lang="ts">
import { computed } from 'vue'
import { getCurrency } from '@/lib/currencies'

// Only the flags we need are bundled (and precached by the service worker for offline use).
const FLAGS = import.meta.glob<string>(
  '/node_modules/flag-icons/flags/1x1/{us,eu,ua,gb,pl,jp,ch,ca,au,cn,cz,dk,se,no,hu,ro,md,ge,tr,kz,ae,sa,il,in,kr,sg,hk,th,id,my,ph,nz,br,mx,za,is}.svg',
  { eager: true, query: '?url', import: 'default' },
)

const { code, small = false } = defineProps<{ code: string; small?: boolean }>()
const src = computed(
  () => FLAGS[`/node_modules/flag-icons/flags/1x1/${getCurrency(code).flag}.svg`],
)
</script>

<template>
  <span class="flag" :class="{ small }" aria-hidden="true">
    <img
      v-if="src"
      :src="src"
      alt=""
      loading="lazy"
      decoding="async"
      :width="small ? 20 : 32"
      :height="small ? 20 : 32"
    />
    <span v-else class="fallback">{{ code.slice(0, 2) }}</span>
  </span>
</template>

<style scoped>
.flag {
  display: block;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 0 0 1px var(--border-2);
  background: var(--surface-2);
}
.flag.small {
  width: 20px;
  height: 20px;
}
img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.fallback {
  display: grid;
  place-items: center;
  height: 100%;
  font: 600 11px var(--font-mono);
}
</style>
