<script setup lang="ts">
import { computed } from 'vue'
import { formatRate, type HistoryPoint } from '@/lib/rates'
import AppIcon from './AppIcon.vue'

const { points, from, to, status, online } = defineProps<{
  points: HistoryPoint[] | null
  from: string
  to: string
  status: 'loading' | 'ready' | 'error'
  online: boolean
}>()
defineEmits<{ retry: [] }>()

const W = 340
const H = 120

const chart = computed(() => {
  const p = points ?? []
  if (p.length < 2) return null
  const rates = p.map((x) => x.rate)
  const min = Math.min(...rates)
  const max = Math.max(...rates)
  const span = max - min || 1
  const xy = p.map(
    (x, i) => [(i / (p.length - 1)) * W, H - 8 - ((x.rate - min) / span) * (H - 16)] as const,
  )
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const first = p[0]!
  const last = p[p.length - 1]!
  return {
    line,
    area: `${line} L${W},${H} L0,${H} Z`,
    end: xy[xy.length - 1]!,
    first,
    last,
    change: ((last.rate - first.rate) / first.rate) * 100,
  }
})

const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00`)
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    .toUpperCase()
</script>

<template>
  <section class="card panel" aria-labelledby="chart-title">
    <div class="head">
      <h2 id="chart-title" class="label">{{ from }}/{{ to }} · 30 days</h2>
      <p v-if="chart" class="mono change" :class="chart.change >= 0 ? 'ink' : 'muted'">
        <AppIcon :name="chart.change >= 0 ? 'up' : 'down'" :size="16" />
        {{ chart.change >= 0 ? '+' : '' }}{{ chart.change.toFixed(2) }}%
      </p>
    </div>

    <div v-if="status === 'loading'" class="skeleton plot" aria-busy="true">
      <span class="sr-only">Loading chart…</span>
    </div>

    <div v-else-if="status === 'error' || !chart" class="state plot">
      <template v-if="from === to">
        <p class="muted">Pick two different currencies to see a chart.</p>
      </template>
      <template v-else>
        <AppIcon :name="online ? 'alert' : 'wifiOff'" />
        <p class="muted">{{ online ? 'Chart could not load.' : 'Chart needs a connection.' }}</p>
        <button v-if="online" type="button" class="link" @click="$emit('retry')">Try again</button>
      </template>
    </div>

    <template v-else>
      <svg
        class="plot"
        :viewBox="`0 0 ${W} ${H}`"
        preserveAspectRatio="none"
        role="img"
        :aria-label="`${from} to ${to} over 30 days: from ${formatRate(chart.first.rate)} to ${formatRate(chart.last.rate)}, ${chart.change.toFixed(2)} percent`"
      >
        <defs>
          <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="var(--acc)" stop-opacity="0.32" />
            <stop offset="1" stop-color="var(--acc)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="chart.area" fill="url(#area)" />
        <path
          :d="chart.line"
          fill="none"
          stroke="var(--acc)"
          stroke-width="2.5"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <div class="foot mono muted">
        <span>{{ fmtDate(chart.first.date) }} · {{ formatRate(chart.first.rate) }}</span>
        <span>{{ fmtDate(chart.last.date) }} · {{ formatRate(chart.last.rate) }}</span>
      </div>
    </template>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 22px;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.change {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.plot {
  width: 100%;
  height: 120px;
  display: block;
}
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px dashed var(--border-2);
  border-radius: 14px;
  color: var(--muted);
  text-align: center;
  font-size: 14px;
}
.foot {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
}
.link {
  color: var(--ink);
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  min-height: 32px;
}
</style>
