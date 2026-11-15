<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useConverterStore } from '@/stores/converter'
import AppIcon from '@/components/AppIcon.vue'
import ConverterCard from '@/components/ConverterCard.vue'
import FavoritePairs from '@/components/FavoritePairs.vue'
import RateChart from '@/components/RateChart.vue'

const store = useConverterStore()
const { favorites, from, to, history, historyStatus, online } = storeToRefs(store)

// ---- theme (dark / light), applied before paint by the inline script in index.html ----
const mode = ref<'dark' | 'light'>(
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
)
function setMode(next: 'dark' | 'light') {
  mode.value = next
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('cv-mode', next)
  } catch {
    // Storage blocked: keep for this visit.
  }
}

// ---- install prompt (PWA) ----
interface InstallEvent extends Event {
  prompt: () => Promise<void>
}
const installEvent = ref<InstallEvent | null>(null)
const onInstallable = (e: Event) => {
  e.preventDefault()
  installEvent.value = e as InstallEvent
}
async function install() {
  await installEvent.value?.prompt()
  installEvent.value = null
}

const onOnline = () => store.setOnline(true)
const onOffline = () => store.setOnline(false)

onMounted(() => {
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  window.addEventListener('beforeinstallprompt', onInstallable)
  void store.loadRates()
})
onBeforeUnmount(() => {
  window.removeEventListener('online', onOnline)
  window.removeEventListener('offline', onOffline)
  window.removeEventListener('beforeinstallprompt', onInstallable)
})

watch([from, to], () => void store.loadHistory(), { immediate: true })
</script>

<template>
  <div class="bgdots" aria-hidden="true"></div>

  <header class="appbar">
    <div class="brand">
      <span class="mark" aria-hidden="true">30</span>
      <div>
        <div class="brand-name">Converto</div>
        <div class="label day">Day 03 / 30</div>
      </div>
    </div>
    <div class="right">
      <button v-if="installEvent" type="button" class="btn install" @click="install">
        <AppIcon name="download" :size="16" /> Install
      </button>
      <span class="pill series"><span class="pill-dot"></span>30 PROJECTS IN 30 DAYS</span>
      <div class="seg" role="group" aria-label="Color theme">
        <button
          type="button"
          :aria-pressed="mode === 'dark'"
          aria-label="Dark mode"
          @click="setMode('dark')"
        >
          <AppIcon name="moon" :size="16" />
        </button>
        <button
          type="button"
          :aria-pressed="mode === 'light'"
          aria-label="Light mode"
          @click="setMode('light')"
        >
          <AppIcon name="sun" :size="16" />
        </button>
      </div>
    </div>
  </header>

  <main>
    <div class="blob glow" aria-hidden="true"></div>
    <h1 class="sr-only">Converto currency converter</h1>
    <div class="column">
      <ConverterCard />
      <div class="grid">
        <FavoritePairs
          :favorites="favorites"
          :from="from"
          :to="to"
          @select="store.setPair"
          @remove="store.toggleFavorite"
        />
        <RateChart
          :points="history"
          :from="from"
          :to="to"
          :status="historyStatus"
          :online="online"
          @retry="store.loadHistory()"
        />
      </div>
    </div>
  </main>

  <footer>
    <span class="pill"><span class="pill-dot"></span>Day 03 / 30 · built by @vladislav_io</span>
  </footer>
</template>

<style scoped>
.appbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 76px;
  padding: 0 48px;
  border-bottom: 1px solid var(--border);
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand-name {
  font-weight: 700;
  font-size: 17px;
  letter-spacing: -0.01em;
}
.day {
  font-size: 11px;
}
.right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.seg button {
  padding: 0;
}
.install {
  height: 40px;
  padding: 0 14px;
  font-size: 14px;
}
main {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  padding: 44px 20px 0;
}
.glow {
  width: 900px;
  height: 900px;
  left: 50%;
  top: -280px;
  transform: translateX(-50%);
}
.column {
  position: relative;
  width: min(780px, 100%);
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}
footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  padding: 32px 20px;
}
@media (max-width: 767px) {
  .appbar {
    height: 64px;
    padding: 0 20px;
  }
  .series {
    display: none;
  }
  main {
    padding-top: 20px;
  }
  /* Large glow is desktop-only: it is expensive to paint on phones. */
  .glow {
    display: none;
  }
  .column,
  .grid {
    gap: 16px;
  }
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
