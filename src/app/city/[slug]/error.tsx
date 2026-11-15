'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Icon } from '@/components/Icon'

/** Error state: the weather API is down, or the user is offline. */
export default function CityError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    setOffline(!navigator.onLine)
    console.error(error)
  }, [error])

  return (
    <main id="main" className="relative z-[1] flex justify-center px-5 pt-16">
      <div
        className="card flex w-full max-w-[480px] flex-col items-center gap-3 p-10 text-center"
        role="alert"
      >
        <span className="iconbox">
          <Icon name={offline ? 'wifiOff' : 'alert'} />
        </span>
        <h1 className="text-lg font-semibold">
          {offline ? "You're offline" : "Couldn't load the forecast"}
        </h1>
        <p className="text-muted text-sm">
          {offline
            ? 'Connect to the internet and try again.'
            : 'The weather service is not responding right now. Please try again in a moment.'}
        </p>
        <div className="mt-2 flex gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn">
            Back to search
          </Link>
        </div>
      </div>
    </main>
  )
}
