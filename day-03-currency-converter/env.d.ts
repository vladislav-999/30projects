/// <reference types="vite/client" />

declare module 'virtual:seed-rates' {
  /** Raw Frankfurter v2 response captured at build time, or null. */
  const seed: { value: unknown; savedAt: number } | null
  export default seed
}
