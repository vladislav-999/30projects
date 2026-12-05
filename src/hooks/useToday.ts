import { useEffect, useState } from 'react'
import { msUntilMidnight, toDayKey } from '../lib/dates'

/**
 * Today's date that rolls over at local midnight (and when the tab wakes up),
 * so a page left open overnight moves the "today" column and checkboxes.
 */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date())

  useEffect(() => {
    const refresh = () =>
      setToday((prev) => (toDayKey(prev) === toDayKey(new Date()) ? prev : new Date()))
    const timer = window.setTimeout(refresh, msUntilMidnight(today) + 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [today])

  return today
}
