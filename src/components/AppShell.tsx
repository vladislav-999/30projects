import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import { Icon } from './Icon'

type Mode = 'dark' | 'light'

export function AppShell() {
  const [mode, setModeState] = useState<Mode>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )
  const setMode = (next: Mode) => {
    setModeState(next)
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('ink-mode', next)
    } catch {
      // Storage blocked: keep for this visit.
    }
  }

  return (
    <>
      <div className="bgdots" aria-hidden="true" />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="appbar">
        <Link to="/" className="brand" aria-label="Inkdown, all notes">
          <span className="mark" aria-hidden="true">
            30
          </span>
          <span>
            <span className="brand-name">Inkdown</span>
            <span className="label day">Day 05 / 30</span>
          </span>
        </Link>
        <div className="row gap-12">
          <span className="pill series">
            <span className="pill-dot" />
            30 PROJECTS IN 30 DAYS
          </span>
          <div className="seg" role="group" aria-label="Color theme">
            <button
              type="button"
              className="icon-only"
              aria-pressed={mode === 'dark'}
              aria-label="Dark mode"
              onClick={() => setMode('dark')}
            >
              <Icon name="moon" size={16} />
            </button>
            <button
              type="button"
              className="icon-only"
              aria-pressed={mode === 'light'}
              aria-label="Light mode"
              onClick={() => setMode('light')}
            >
              <Icon name="sun" size={16} />
            </button>
          </div>
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <span className="pill">
          <span className="pill-dot" />
          Day 05 / 30 · built by @vladislav_io
        </span>
      </footer>
    </>
  )
}
