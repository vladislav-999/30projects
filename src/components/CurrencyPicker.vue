<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue'
import { getCurrency, searchCurrencies } from '@/lib/currencies'
import AppIcon from './AppIcon.vue'
import CurrencyFlag from './CurrencyFlag.vue'

const { label } = defineProps<{ label: string }>()
const model = defineModel<string>({ required: true })

const dialog = ref<HTMLDialogElement | null>(null)
const search = ref<HTMLInputElement | null>(null)
const query = ref('')
const results = computed(() => searchCurrencies(query.value))
const current = computed(() => getCurrency(model.value))
const titleId = useId()
// The list is only rendered while the dialog is open (keeps the initial DOM small).
const isOpen = ref(false)

async function open() {
  query.value = ''
  isOpen.value = true
  dialog.value?.showModal()
  await nextTick()
  search.value?.focus()
}

function pick(code: string) {
  model.value = code
  dialog.value?.close()
}

function onSearchEnter() {
  const first = results.value[0]
  if (first) pick(first.code)
}
</script>

<template>
  <button
    type="button"
    class="picker"
    :aria-label="`${label}: ${current.name}. Change currency`"
    @click="open"
  >
    <CurrencyFlag :code="model" />
    <span class="text">
      <span class="code mono">{{ current.code }}</span>
      <span class="name">{{ current.name }}</span>
    </span>
    <AppIcon name="chevron" class="muted" />
  </button>

  <dialog
    ref="dialog"
    class="sheet"
    :aria-labelledby="titleId"
    @click.self="dialog?.close()"
    @close="isOpen = false"
  >
    <div v-if="isOpen" class="sheet-inner">
      <div class="sheet-head">
        <h2 :id="titleId" class="label">{{ label }} currency</h2>
        <button type="button" class="close" aria-label="Close" @click="dialog?.close()">
          <AppIcon name="x" />
        </button>
      </div>
      <label class="field search">
        <AppIcon name="search" />
        <span class="sr-only">Search currencies</span>
        <input
          ref="search"
          v-model="query"
          type="search"
          placeholder="Search code or name"
          autocomplete="off"
          @keydown.enter.prevent="onSearchEnter"
        />
      </label>
      <ul class="list">
        <li v-for="c in results" :key="c.code">
          <button
            type="button"
            class="option"
            :class="{ active: c.code === model }"
            :aria-current="c.code === model ? 'true' : undefined"
            @click="pick(c.code)"
          >
            <CurrencyFlag :code="c.code" small />
            <span class="mono code-s">{{ c.code }}</span>
            <span class="muted">{{ c.name }}</span>
          </button>
        </li>
        <li v-if="results.length === 0" class="empty muted">No currency matches “{{ query }}”.</li>
      </ul>
    </div>
  </dialog>
</template>

<style scoped>
.picker {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  height: 76px;
  padding: 0 18px;
  border-radius: 18px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  text-align: left;
  cursor: pointer;
}
.picker:hover {
  border-color: var(--border-2);
}
.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.code {
  font-weight: 700;
  font-size: 18px;
}
.name {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sheet {
  width: min(440px, calc(100vw - 32px));
  max-height: min(640px, calc(100dvh - 64px));
  padding: 0;
  border: 1px solid var(--border-2);
  border-radius: 20px;
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow);
}
.sheet::backdrop {
  background: rgba(5, 5, 10, 0.6);
}
.sheet-inner {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  max-height: inherit;
}
.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.close {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  color: var(--muted);
  cursor: pointer;
}
.search input {
  all: unset;
  flex: 1;
  min-width: 0;
  color: var(--text);
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  max-height: 420px;
}
.option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 0 12px;
  border-radius: 12px;
  text-align: left;
  cursor: pointer;
}
.option:hover,
.option.active {
  background: var(--surface-2);
}
.code-s {
  width: 44px;
  font-weight: 700;
}
.empty {
  padding: 16px 12px;
}
</style>
