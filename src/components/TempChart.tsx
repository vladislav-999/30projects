'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { HourPoint } from '@/lib/weather'

export default function TempChart({ data, unit }: { data: HourPoint[]; unit: string }) {
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--acc)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--acc)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          interval={2}
          tickLine={false}
          axisLine={false}
          tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={44}
          domain={['dataMin - 2', 'dataMax + 2']}
          tickFormatter={(v: number) => `${Math.round(v)}°`}
          tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
        />
        <Tooltip
          cursor={{ stroke: 'var(--border-2)' }}
          contentStyle={{
            background: 'var(--surface)',
            border: '1px solid var(--border-2)',
            borderRadius: 12,
            color: 'var(--text)',
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
          }}
          formatter={(v) => [`${Math.round(Number(v))}${unit}`, 'Temperature']}
        />
        <Area
          type="monotone"
          dataKey="temp"
          stroke="var(--acc)"
          strokeWidth={2.5}
          fill="url(#tempFill)"
          isAnimationActive={!reduced}
          dot={false}
          activeDot={{ r: 5, fill: 'var(--text)', stroke: 'var(--acc)' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
