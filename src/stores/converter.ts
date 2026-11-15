import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { CURRENCY_CODES } from '@/lib/currencies'
import {
  API,
  convert,
  parseAmount,
  parseHistory,
  parseLatest,
  rateOf,
  type HistoryPoint,
  type RatesSnapshot,
} from '@/lib/rates'
import { readCache, staleWhileRevalidate, type Cached } from '@/lib/swr'
import seed from 'virtual:seed-rates'

export interface Pair {
  from: string
  to: string
}

const BASE = 'USD'
const RATES_KEY = 'cv-rates'
const PREFS_KEY = 'cv-prefs'
const HISTORY_DAYS = 30

const DEFAULT_FAVORITES: Pair[] = [
  { from: 'USD', to: 'UAH' },
  { from: 'EUR', to: 'UAH' },
  { from: 'EUR', to: 'USD' },
  { from: 'GBP', to: 'EUR' },
  { from: 'USD', to: 'PLN' },
  { from: 'USD', to: 'JPY' },
]

interface Prefs {
  amountInput: string
  from: string
  to: string
  favorites: Pair[]
}

const isCode = (v: unknown): v is string => typeof v === 'string' && CURRENCY_CODES.includes(v)

function loadPrefs(): Prefs {
  const fallback: Prefs = {
    amountInput: '1,250.00',
    from: 'USD',
    to: 'UAH',
    favorites: DEFAULT_FAVORITES,
  }
  const cached = readCache<Partial<Prefs>>(PREFS_KEY)?.value
  if (!cached) return fallback
  return {
    amountInput: typeof cached.amountInput === 'string' ? cached.amountInput : fallback.amountInput,
    from: isCode(cached.from) ? cached.from : fallback.from,
    to: isCode(cached.to) ? cached.to : fallback.to,
    favorites: Array.isArray(cached.favorites)
      ? cached.favorites.filter((p) => isCode(p?.from) && isCode(p?.to))
      : fallback.favorites,
  }
}

async function getJSON(url: string): Promise<unknown> {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

const pairKey = (p: Pair) => `${p.from}-${p.to}`

/** Rates baked in at build time, used on a first visit before the network answers. */
function seedSnapshot(): Cached<RatesSnapshot> | null {
  if (!seed) return null
  try {
    return { value: parseLatest(seed.value, BASE), savedAt: seed.savedAt }
  } catch {
    return null
  }
}

export const useConverterStore = defineStore('converter', () => {
  const prefs = loadPrefs()
  const amountInput = ref(prefs.amountInput)
  const from = ref(prefs.from)
  const to = ref(prefs.to)
  const favorites = ref<Pair[]>(prefs.favorites)

  const snapshot = ref<RatesSnapshot | null>(null)
  const updatedAt = ref<number | null>(null)
  const status = ref<'loading' | 'ready' | 'error'>('loading')
  const refreshing = ref(false)
  const lastError = ref<string | null>(null)
  const online = ref(typeof navigator === 'undefined' ? true : navigator.onLine)

  const history = ref<HistoryPoint[] | null>(null)
  const historyStatus = ref<'loading' | 'ready' | 'error'>('loading')

  const amount = computed(() => parseAmount(amountInput.value))
  const result = computed(() =>
    snapshot.value && amount.value !== null
      ? convert(amount.value, from.value, to.value, snapshot.value)
      : null,
  )
  const rate = computed(() =>
    snapshot.value ? rateOf(from.value, to.value, snapshot.value) : null,
  )
  const inverse = computed(() =>
    snapshot.value ? rateOf(to.value, from.value, snapshot.value) : null,
  )
  const isFavorite = computed(() =>
    favorites.value.some((p) => p.from === from.value && p.to === to.value),
  )

  watch(
    [amountInput, from, to, favorites],
    () => {
      try {
        localStorage.setItem(
          PREFS_KEY,
          JSON.stringify({
            value: {
              amountInput: amountInput.value,
              from: from.value,
              to: to.value,
              favorites: favorites.value,
            },
            savedAt: Date.now(),
          }),
        )
      } catch {
        // Storage blocked: preferences last for this visit only.
      }
    },
    { deep: true },
  )

  /** Stale-while-revalidate: cached rates render instantly, fresh ones replace them when they arrive. */
  async function loadRates(): Promise<void> {
    refreshing.value = true
    lastError.value = null
    const quotes = CURRENCY_CODES.filter((c) => c !== BASE).join(',')
    const res = await staleWhileRevalidate<RatesSnapshot>({
      key: RATES_KEY,
      fallback: seedSnapshot(),
      fetcher: async () =>
        parseLatest(await getJSON(`${API}/rates?base=${BASE}&quotes=${quotes}`), BASE),
      onValue: (value, _source, savedAt) => {
        snapshot.value = value
        updatedAt.value = savedAt
        status.value = 'ready'
      },
    })
    refreshing.value = false
    if (!res.fresh) {
      lastError.value = res.error instanceof Error ? res.error.message : 'Network error'
      if (!res.cached) status.value = 'error'
    }
  }

  async function loadHistory(): Promise<void> {
    const pair = { from: from.value, to: to.value }
    const end = new Date()
    const start = new Date(end.getTime() - HISTORY_DAYS * 86_400_000)
    const iso = (d: Date) => d.toISOString().slice(0, 10)
    historyStatus.value = 'loading'
    history.value = null
    if (pair.from === pair.to) {
      historyStatus.value = 'error'
      return
    }
    const res = await staleWhileRevalidate<HistoryPoint[]>({
      key: `cv-history-${pairKey(pair)}`,
      fetcher: async () =>
        parseHistory(
          await getJSON(
            `${API}/rates?base=${pair.from}&quotes=${pair.to}&from=${iso(start)}&to=${iso(end)}`,
          ),
        ),
      onValue: (value) => {
        // Ignore late answers for a pair the user already left.
        if (pair.from !== from.value || pair.to !== to.value) return
        history.value = value
        historyStatus.value = value.length > 1 ? 'ready' : 'error'
      },
    })
    if (!res.fresh && !res.cached && pair.from === from.value && pair.to === to.value) {
      historyStatus.value = 'error'
    }
  }

  function setPair(p: Pair): void {
    from.value = p.from
    to.value = p.to
  }

  function swap(): void {
    setPair({ from: to.value, to: from.value })
  }

  function toggleFavorite(p: Pair = { from: from.value, to: to.value }): void {
    const i = favorites.value.findIndex((f) => f.from === p.from && f.to === p.to)
    if (i >= 0) favorites.value.splice(i, 1)
    else favorites.value.push({ ...p })
  }

  function setOnline(v: boolean): void {
    online.value = v
    if (v) void loadRates()
  }

  return {
    amountInput,
    from,
    to,
    favorites,
    snapshot,
    updatedAt,
    status,
    refreshing,
    lastError,
    online,
    history,
    historyStatus,
    amount,
    result,
    rate,
    inverse,
    isFavorite,
    loadRates,
    loadHistory,
    setPair,
    swap,
    toggleFavorite,
    setOnline,
  }
})
