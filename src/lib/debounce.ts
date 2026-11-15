export interface Debounced<A extends unknown[]> {
  (...args: A): void
  cancel: () => void
}

/** Calls `fn` only after `wait` ms have passed without another call. */
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number,
): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const debounced = (...args: A) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
  debounced.cancel = () => clearTimeout(timer)
  return debounced
}

/** The search box waits this long after the last keystroke before calling the geocoding API. */
export const SEARCH_DEBOUNCE_MS = 300
