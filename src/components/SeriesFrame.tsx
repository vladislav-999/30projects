import { useTheme } from '../hooks/useTheme'
import { Icon } from './Icon'

const DAY = '06'
const AUTHOR = '@vladislav_io'

export function SeriesHeader({ project }: { project: string }) {
  const { theme, setTheme } = useTheme()
  return (
    <header className="appbar">
      <div className="brand">
        <div className="badge30" aria-hidden="true">
          30
        </div>
        <div className="min-w-0">
          <div className="pname">{project}</div>
          <div className="dayl">Day {DAY} / 30</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="pill series-pill">
          <span className="d" aria-hidden="true" />
          30 Projects in 30 Days
        </span>
        <div className="seg icons" role="group" aria-label="Color theme">
          <button
            type="button"
            aria-label="Dark theme"
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme('dark')}
          >
            <Icon name="moon" size="s" />
          </button>
          <button
            type="button"
            aria-label="Light theme"
            aria-pressed={theme === 'light'}
            onClick={() => setTheme('light')}
          >
            <Icon name="sun" size="s" />
          </button>
        </div>
      </div>
    </header>
  )
}

export function SeriesFooter() {
  return (
    <footer className="foot">
      <span className="pill">
        <span className="d" aria-hidden="true" />
        Day {DAY} / 30 · built by {AUTHOR}
      </span>
    </footer>
  )
}
