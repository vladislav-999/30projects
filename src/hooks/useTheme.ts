import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 't30-theme'

/** The theme is set on <html> by an inline script in index.html before first paint. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )
  const setTheme = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'light' ? '#F7F7FA' : '#0B0B10')
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // storage blocked: the theme still applies for this visit
    }
    setThemeState(next)
  }, [])
  return { theme, setTheme }
}
