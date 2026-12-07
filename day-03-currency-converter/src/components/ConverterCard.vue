<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { getCurrency } from '@/lib/currencies'
import { formatAgo, formatAmount, formatRate } from '@/lib/rates'
import { useConverterStore } from '@/stores/converter'
import AppIcon from './AppIcon.vue'
import CurrencyPicker from './CurrencyPicker.vue'

const store = useConverterStore()
const {
  amountInput,
  from,
  to,
  amount,
  result,
  rate,
  inverse,
  status,
  refreshing,
  online,
  updatedAt,
  lastError,
  isFavorite,
} = storeToRefs(store)

// Re-render "updated X min ago" every 30 s.
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 30_000)))
onBeforeUnmount(() => clearInterval(timer))

const ago = computed(() => (updatedAt.value ? formatAgo(now.value - updatedAt.value) : ''))
const badge = computed(() => {
  if (!online.value) return { off: true, text: `Offline · rates from ${ago.value}` }
  if (refreshing.value && status.value === 'ready') return { off: false, text: 'Updating rates…' }
  if (lastError.value) return { off: true, text: `Couldn't refresh · rates from ${ago.value}` }
  return { off: false, text: `Rates updated ${ago.value}` }
})
const invalid = computed(() => amountInput.value.trim() !== '' && amount.value === null)
</script>

<template>
  <section class="glass converter" aria-labelledby="amount-label">
    <div class="row-between">
      <label id="amount-label" class="label" for="amount">Amount</label>
      <span v-if="status === 'ready'" class="status" :class="{ off: badge.off }" role="status">
        <AppIcon v-if="!online" name="wifiOff" :size="14" />
        <span v-else class="dot"></span>
        {{ badge.text }}
        <button
          v-if="lastError && online"
          type="button"
          class="retry"
          aria-label="Retry loading rates"
          @click="store.loadRates()"
        >
          <AppIcon name="refresh" :size="14" />
        </button>
      </span>
    </div>

    <div class="field amount" :class="{ invalid }">
      <span class="symbol display muted" aria-hidden="true">{{ getCurrency(from).symbol }}</span>
      <input
        id="amount"
        v-model="amountInput"
        class="display"
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
        :aria-invalid="invalid"
        aria-describedby="amount-hint"
      />
      <span class="kbd">{{ from }}</span>
    </div>
    <p id="amount-hint" class="hint" :class="{ err: invalid }">
      {{ invalid ? 'Enter a number, for example 1,250.50' : '' }}
    </p>

    <div class="pickers">
      <div class="slot from"><CurrencyPicker v-model="from" label="From" /></div>
      <button
        type="button"
        class="btn-primary swap"
        aria-label="Swap currencies"
        @click="store.swap()"
      >
        <AppIcon name="swap" />
      </button>
      <div class="slot to"><CurrencyPicker v-model="to" label="To" /></div>
      <button
        type="button"
        class="star"
        :class="{ on: isFavorite }"
        :aria-pressed="isFavorite"
        :aria-label="isFavorite ? `Unpin ${from} to ${to}` : `Pin ${from} to ${to} to favorites`"
        @click="store.toggleFavorite()"
      >
        <AppIcon name="star" :filled="isFavorite" />
      </button>
    </div>

    <hr class="divider" />

    <div v-if="status === 'loading'" class="result-skeleton" aria-busy="true">
      <div class="skeleton big"></div>
      <div class="skeleton small"></div>
      <span class="sr-only">Loading exchange rates…</span>
    </div>

    <div v-else-if="status === 'error'" class="error" role="alert">
      <AppIcon :name="online ? 'alert' : 'wifiOff'" :size="24" />
      <div>
        <p class="title">{{ online ? "Can't load exchange rates" : "You're offline" }}</p>
        <p class="muted">
          {{
            online
              ? 'The rates service is not responding. Please try again in a moment.'
              : 'Connect once to download rates. After that, Converto works offline.'
          }}
        </p>
      </div>
      <button v-if="online" type="button" class="btn" @click="store.loadRates()">Try again</button>
    </div>

    <div v-else class="result">
      <div class="converted">
        <p class="label">Converted</p>
        <p class="value" aria-live="polite">
          <span class="display ink num">{{ result === null ? '—' : formatAmount(result) }}</span>
          <span class="display muted cur">{{ to }}</span>
        </p>
      </div>
      <div v-if="rate !== null && inverse !== null" class="rates mono">
        <span>1 {{ from }} = {{ formatRate(rate) }} {{ to }}</span>
        <span class="muted">1 {{ to }} = {{ formatRate(inverse) }} {{ from }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.converter {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 32px;
}
.row-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  font: 500 12px var(--font-mono);
  background: var(--acc-soft);
  color: var(--ink);
}
.status .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}
.status.off {
  background: var(--surface-2);
  color: var(--muted);
  border: 1px solid var(--border);
}
.retry {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-right: -8px;
  color: inherit;
  cursor: pointer;
}
.amount {
  height: 120px;
  padding: 0 28px;
  border-radius: 20px;
}
.amount:focus-within {
  border-color: transparent;
  background:
    linear-gradient(var(--surface), var(--surface)) padding-box,
    var(--grad) border-box;
  box-shadow: 0 0 0 4px var(--acc-soft);
}
.amount.invalid {
  border-color: var(--ink);
}
.amount input {
  all: unset;
  flex: 1;
  min-width: 0;
  font-family: var(--font-display);
  font-size: clamp(48px, 8vw, 88px);
  line-height: 1;
  color: var(--text);
}
.symbol {
  font-size: clamp(32px, 5vw, 56px);
}
.hint {
  min-height: 0;
  margin-top: -8px;
  font-size: 13px;
}
.hint.err {
  color: var(--ink);
}
.pickers {
  display: flex;
  align-items: center;
  gap: 12px;
}
.slot {
  flex: 1;
  min-width: 0;
  display: flex;
}
.swap {
  display: grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  cursor: pointer;
}
@media (prefers-reduced-motion: no-preference) {
  .swap {
    transition: transform 0.25s ease;
  }
  .swap:active {
    transform: rotate(180deg);
  }
}
.star {
  display: grid;
  place-items: center;
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  border: 1px solid var(--border);
  color: var(--muted);
  cursor: pointer;
}
.star.on {
  color: var(--ink);
  border-color: var(--ink);
}
.result {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}
.converted {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.value {
  display: flex;
  align-items: baseline;
  gap: 14px;
  flex-wrap: wrap;
}
.num {
  font-size: clamp(48px, 9vw, 96px);
  overflow-wrap: anywhere;
}
.cur {
  font-size: clamp(24px, 3.5vw, 36px);
}
.rates {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  padding-bottom: 8px;
  font-size: 14px;
}
.rates .muted {
  font-size: 13px;
}
.result-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.skeleton.big {
  height: 96px;
  width: 70%;
}
.skeleton.small {
  height: 20px;
  width: 40%;
}
.error {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 16px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  color: var(--ink);
}
.error > div {
  flex: 1;
}
.error .title {
  font-weight: 600;
  color: var(--text);
}
.error .muted {
  font-size: 14px;
}

@media (max-width: 720px) {
  .converter {
    padding: 20px;
  }
  .amount {
    height: 88px;
    padding: 0 18px;
  }
  .pickers {
    display: grid;
    grid-template-columns: 1fr 48px;
    grid-template-areas: 'from star' 'swap swap' 'to to';
    gap: 8px;
  }
  .slot.from {
    grid-area: from;
  }
  .swap {
    grid-area: swap;
    justify-self: center;
    width: 48px;
    height: 48px;
    transform: rotate(90deg);
  }
  .slot.to {
    grid-area: to;
  }
  .star {
    grid-area: star;
    height: 76px;
  }
  .rates {
    align-items: flex-start;
  }
  .error {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
