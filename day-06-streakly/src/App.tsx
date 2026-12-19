import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { HabitDialog, type DialogState } from './components/HabitDialog'
import { HabitList, type HabitRow } from './components/HabitList'
import { Heatmap } from './components/Heatmap'
import { Icon } from './components/Icon'
import { SeriesFooter, SeriesHeader } from './components/SeriesFrame'
import { StatsRow } from './components/StatsRow'
import { useToday } from './hooks/useToday'
import { parseBackup, toBackup } from './lib/backup'
import { toDayKey } from './lib/dates'
import { buildHeatmap, countByDay } from './lib/heatmap'
import { sampleData } from './lib/sample'
import { computeStats } from './lib/stats'
import { retrySave, useHabits, useStorageHealth } from './lib/store'
import { bestStreak, currentStreak } from './lib/streaks'

const mobileQuery = '(max-width: 767px)'
const subscribeMobile = (cb: () => void) => {
  const mq = window.matchMedia(mobileQuery)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function useHydrated() {
  const [hydrated, setHydrated] = useState(() => useHabits.persist.hasHydrated())
  useEffect(() => useHabits.persist.onFinishHydration(() => setHydrated(true)), [])
  return hydrated
}

export default function App() {
  const today = useToday()
  const todayKey = toDayKey(today)
  const hydrated = useHydrated()
  const loading = !hydrated
  const isMobile = useSyncExternalStore(subscribeMobile, () => matchMedia(mobileQuery).matches)

  const habits = useHabits((s) => s.habits)
  const checkIns = useHabits((s) => s.checkIns)
  const { addHabit, updateHabit, deleteHabit, toggleCheckIn, replaceAll } = useHabits.getState()
  const storage = useStorageHealth((s) => s.health)

  const [filter, setFilter] = useState<string>('all')
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' })
  const [importMessage, setImportMessage] = useState<{
    kind: 'ok' | 'error'
    text: string
  } | null>(null)

  const activeFilter = filter === 'all' || habits.some((h) => h.id === filter) ? filter : 'all'

  // The 371-cell grid is built once per change of check-ins / filter / day, not on hover or typing.
  const heatmap = useMemo(() => {
    const lists =
      activeFilter === 'all'
        ? habits.map((h) => checkIns[h.id] ?? [])
        : [checkIns[activeFilter] ?? []]
    return buildHeatmap(today, countByDay(lists), { single: activeFilter !== 'all' })
    // `today` only changes identity when the day rolls over (see useToday)
  }, [habits, checkIns, activeFilter, today])

  const stats = useMemo(() => computeStats({ habits, checkIns }, today), [habits, checkIns, today])

  const rows: HabitRow[] = useMemo(
    () =>
      habits.map((habit) => {
        const days = checkIns[habit.id] ?? []
        return {
          habit,
          doneToday: days.includes(todayKey),
          current: currentStreak(days, today),
          best: bestStreak(days).length,
        }
      }),
    [habits, checkIns, today, todayKey],
  )

  const empty = hydrated && habits.length === 0
  const bestCurrent = Math.max(0, ...rows.map((r) => r.current))
  const heatmapLabel = empty
    ? 'Heatmap: no check-ins yet'
    : `Heatmap of daily check-ins for the last 53 weeks; ${heatmap.total} check-ins, longest current streak ${bestCurrent} days`

  const exportData = () => {
    const blob = new Blob([JSON.stringify(toBackup({ habits, checkIns }), null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `streakly-backup-${todayKey}.json`
    a.click()
    URL.revokeObjectURL(url)
    setImportMessage({ kind: 'ok', text: 'Backup downloaded.' })
  }

  const importData = async (file: File) => {
    const result = parseBackup(await file.text())
    if (!result.ok) {
      setImportMessage({ kind: 'error', text: result.error })
      return
    }
    replaceAll(result.data)
    setImportMessage({
      kind: 'ok',
      text: `Imported ${result.data.habits.length} habit${result.data.habits.length === 1 ? '' : 's'}.`,
    })
  }

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="bgdots" aria-hidden="true" />
      <div className="glow" style={{ width: 820, height: 820, left: -240, top: -360 }} />
      <div className="glow c" style={{ width: 620, height: 620, right: -220, top: 260 }} />
      <SeriesHeader project="Streakly" />

      <main id="main" className="z wrap flex flex-col gap-5 pt-6 md:gap-7 md:pt-10">
        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2.5">
            <p className="label">Habit tracker · last 53 weeks</p>
            <h1 className="text-[30px] leading-[1.05] font-semibold tracking-[-0.025em] md:text-[40px]">
              Don’t break the chain.
            </h1>
          </div>
          <button
            type="button"
            className={`btn btn-primary ${isMobile ? 'btn-icon' : ''}`}
            aria-label="Add habit"
            onClick={() => setDialog({ mode: 'add' })}
          >
            <Icon name="plus" strokeWidth={2.4} />
            {!isMobile && <span>Add habit</span>}
          </button>
        </div>

        {storage === 'blocked' && (
          <div className="banner" role="alert">
            <Icon name="database" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">Can’t save on this device</div>
              <div className="muted text-[13px]">
                Your browser is blocking storage. Changes work for now but will be lost when you
                close the tab. Export a backup to keep them.
              </div>
            </div>
            <button type="button" className="btn btn-sm" onClick={retrySave}>
              <Icon name="retry" size="s" />
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-6">
            <section className="card relative p-[18px] md:p-7" aria-labelledby="heatmap-title">
              <div className="mb-[22px] flex flex-wrap items-center justify-between gap-4">
                <h2 id="heatmap-title" className="text-[17px] font-semibold">
                  {loading ? (
                    <span className="sk block h-[22px] w-[220px]" />
                  ) : (
                    <>
                      <span className="display mr-1.5 text-[26px]">
                        {heatmap.total.toLocaleString('en-US')}
                      </span>{' '}
                      check-ins in the last year
                    </>
                  )}
                </h2>
                {habits.length > 0 && (
                  <div className="seg scroll" role="group" aria-label="Show check-ins for">
                    <button
                      type="button"
                      aria-pressed={activeFilter === 'all'}
                      onClick={() => setFilter('all')}
                    >
                      All habits
                    </button>
                    {habits.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        aria-pressed={activeFilter === h.id}
                        onClick={() => setFilter(h.id)}
                      >
                        <span aria-hidden="true">{h.emoji}</span>
                        {h.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Heatmap
                heatmap={heatmap}
                cell={isMobile ? 12 : 13}
                loading={loading}
                label={heatmapLabel}
              />

              {empty && (
                <div className="pointer-events-none absolute inset-x-4 top-[60px] bottom-14 grid place-items-center">
                  <div className="card flex max-w-[520px] items-center gap-[18px] px-[26px] py-[22px] shadow-[0_30px_80px_-30px_var(--glow)]">
                    <div className="iconbox h-[52px] w-[52px] rounded-2xl">
                      <Icon name="grid" size="l" />
                    </div>
                    <div className="flex-1">
                      <div className="text-[17px] font-semibold">Your first square is waiting</div>
                      <div className="muted text-sm">
                        Add a habit and tick it today. Every check-in lights up one square.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-[18px] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="mono muted mr-1 text-[11px]">Less</span>
                  {[0, 1, 2, 3, 4].map((l) => (
                    <i key={l} className={`legend-sq lv${l}`} />
                  ))}
                  <span className="mono muted ml-1 text-[11px]">More</span>
                </div>
                <span className="mono muted text-xs">0 · 1 · 2 · 3 · 4+ check-ins a day</span>
              </div>
            </section>

            <StatsRow stats={stats} loading={loading} compact={isMobile} />
          </div>

          <HabitList
            rows={rows}
            today={today}
            todayKey={todayKey}
            loading={loading}
            onToggle={toggleCheckIn}
            onEdit={(habit) => setDialog({ mode: 'edit', habit })}
            onAdd={() => setDialog({ mode: 'add' })}
            onQuickAdd={(name, emoji) => addHabit(name, emoji, today)}
            onSample={() => replaceAll(sampleData(today))}
            onExport={exportData}
            onImport={(file) => void importData(file)}
            importMessage={importMessage}
          />
        </div>
      </main>

      <SeriesFooter />

      <HabitDialog
        state={dialog}
        onClose={() => setDialog({ mode: 'closed' })}
        onSave={(values) => {
          if (dialog.mode === 'edit') updateHabit(dialog.habit.id, values)
          else addHabit(values.name, values.emoji, today)
          setDialog({ mode: 'closed' })
        }}
        onDelete={(id) => {
          deleteHabit(id)
          setDialog({ mode: 'closed' })
        }}
      />
    </div>
  )
}
