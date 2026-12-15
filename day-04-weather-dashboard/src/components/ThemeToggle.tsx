'use client'

import { useSyncExternalStore } from 'react'
import { Icon } from './Icon'

type Mode = 'dark' | 'light'

const subscribe = (cb: () => void) => {
  const obs = new MutationObserver(cb)
  obs.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => obs.disconnect()
}
const getMode = (): Mode => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function ThemeToggle() {
  const mode = useSyncExternalStore<Mode>(subscribe, getMode, () => 'dark')

  const set = (next: Mode) => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('sky-mode', next)
    } catch {
      // Storage blocked: keep the choice for this visit.
    }
  }

  return (
    <div className="seg" role="group" aria-label="Color theme">
      <button
        type="button"
        aria-pressed={mode === 'dark'}
        aria-label="Dark mode"
        onClick={() => set('dark')}
      >
        <Icon name="moon" size={16} />
      </button>
      <button
        type="button"
        aria-pressed={mode === 'light'}
        aria-label="Light mode"
        onClick={() => set('light')}
      >
        <Icon name="sun" size={16} />
      </button>
    </div>
  )
}
