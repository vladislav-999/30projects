'use client'

import dynamic from 'next/dynamic'
import type { HourPoint } from '@/lib/weather'

// Recharts is loaded on demand and only in the browser, so it never delays the first paint.
const TempChart = dynamic(() => import('./TempChart'), {
  ssr: false,
  loading: () => <div className="skeleton h-full w-full" aria-hidden="true" />,
})

export function ChartCard({
  data,
  unit,
  summary,
}: {
  data: HourPoint[]
  unit: string
  summary: string
}) {
  return (
    <div className="h-[200px] w-full" role="img" aria-label={summary}>
      <TempChart data={data} unit={unit} />
    </div>
  )
}
