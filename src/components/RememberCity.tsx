'use client'

import { useEffect } from 'react'
import type { Place } from '@/lib/city'
import { addRecent, readRecent, saveRecent } from '@/lib/recent'

/** Saves the opened city to "Recent cities" (renders nothing). */
export function RememberCity({ place }: { place: Place }) {
  useEffect(() => {
    saveRecent(addRecent(readRecent(), place))
  }, [place])
  return null
}
