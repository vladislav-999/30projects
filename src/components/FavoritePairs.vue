<script setup lang="ts">
import type { Pair } from '@/stores/converter'
import AppIcon from './AppIcon.vue'
import CurrencyFlag from './CurrencyFlag.vue'

const { favorites, from, to } = defineProps<{ favorites: Pair[]; from: string; to: string }>()
defineEmits<{ select: [Pair]; remove: [Pair] }>()
</script>

<template>
  <section class="card panel" aria-labelledby="fav-title">
    <div class="head">
      <h2 id="fav-title" class="label">Favorite pairs</h2>
      <span class="muted count mono">{{ favorites.length }}</span>
    </div>

    <div v-if="favorites.length === 0" class="empty">
      <p class="title">No favorite pairs yet</p>
      <p class="muted">Tap the star next to the converter to pin the current pair.</p>
    </div>

    <ul v-else class="chips">
      <li
        v-for="p in favorites"
        :key="`${p.from}-${p.to}`"
        class="chip"
        :class="{ on: p.from === from && p.to === to }"
      >
        <button
          type="button"
          class="chip-main"
          :aria-pressed="p.from === from && p.to === to"
          :aria-label="`Convert ${p.from} to ${p.to}`"
          @click="$emit('select', p)"
        >
          <span class="flags">
            <CurrencyFlag :code="p.from" small />
            <CurrencyFlag :code="p.to" small class="second" />
          </span>
          <span class="mono">{{ p.from }} → {{ p.to }}</span>
        </button>
        <button
          type="button"
          class="chip-x"
          :aria-label="`Unpin ${p.from} to ${p.to}`"
          @click="$emit('remove', p)"
        >
          <AppIcon name="x" :size="14" />
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.count {
  font-size: 12px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.chip {
  display: inline-flex;
  align-items: center;
  height: 44px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
}
.chip.on {
  color: var(--text);
  border-color: transparent;
  background:
    linear-gradient(var(--surface-2), var(--surface-2)) padding-box,
    var(--grad) border-box;
}
.chip-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 4px 0 8px;
  font-size: 13px;
  cursor: pointer;
}
.chip-x {
  display: grid;
  place-items: center;
  width: 32px;
  height: 100%;
  border-radius: 0 999px 999px 0;
  color: var(--muted);
  cursor: pointer;
}
.chip-x:hover {
  color: var(--text);
}
.flags {
  display: flex;
}
.second {
  margin-left: -6px;
}
.empty {
  padding: 18px;
  border: 1px dashed var(--border-2);
  border-radius: 14px;
  text-align: center;
  font-size: 14px;
}
.empty .title {
  font-weight: 600;
  margin-bottom: 4px;
}
</style>
