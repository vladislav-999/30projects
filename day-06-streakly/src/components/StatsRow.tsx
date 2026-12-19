import type { Stats } from '../lib/stats'

interface Props {
  stats: Stats
  loading: boolean
  compact: boolean
}

export function StatsRow({ stats, loading, compact }: Props) {
  const empty = stats.total === 0
  const items = [
    {
      label: 'Total check-ins',
      value: stats.total.toLocaleString('en-US'),
      unit: '',
      bar: Math.min(1, stats.total / 1500),
      note: empty ? 'Nothing logged yet' : `+${stats.thisMonth} this month`,
    },
    {
      label: 'Longest streak',
      value: String(stats.longest),
      unit: stats.longest === 1 ? 'day' : 'days',
      bar: stats.longest > 0 ? 1 : 0,
      note: stats.longestNote || '—',
    },
    {
      label: 'Completion',
      value: stats.completion === null ? '—' : `${Math.round(stats.completion * 100)}%`,
      unit: '',
      bar: stats.completion ?? 0,
      note: stats.completion === null ? 'Needs a habit first' : 'of planned days this year',
    },
  ]

  return (
    <dl className="m-0 grid grid-cols-3 gap-2.5 md:gap-6">
      {items.map((s) => (
        <div key={s.label} className="card flex min-w-0 flex-col gap-2.5 p-3.5 md:p-[22px]">
          <dt className="label text-[9px] md:text-[11px]">{s.label}</dt>
          <dd className="m-0">
            {loading ? (
              <div className="sk h-[30px] w-[70%] md:h-[52px]" />
            ) : (
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="display text-[30px] md:text-[52px]">{s.value}</span>
                <span className="mono muted text-xs">{s.unit}</span>
              </div>
            )}
          </dd>
          {!compact && (
            <>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.round(s.bar * 100)}%`, background: 'var(--grad)' }}
                />
              </div>
              <dd className="muted m-0 truncate text-[13px]">{s.note}</dd>
            </>
          )}
        </div>
      ))}
    </dl>
  )
}
