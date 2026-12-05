import { format } from 'date-fns'
import { useRef, type ChangeEvent } from 'react'
import type { DayKey } from '../lib/dates'
import type { Habit } from '../lib/types'
import { Icon } from './Icon'

export interface HabitRow {
  habit: Habit
  doneToday: boolean
  current: number
  best: number
}

interface Props {
  rows: HabitRow[]
  today: Date
  todayKey: DayKey
  loading: boolean
  onToggle: (id: string, day: DayKey) => void
  onEdit: (habit: Habit) => void
  onAdd: () => void
  onQuickAdd: (name: string, emoji: string) => void
  onSample: () => void
  onExport: () => void
  onImport: (file: File) => void
  importMessage: { kind: 'ok' | 'error'; text: string } | null
}

const PRESETS = [
  ['📖', 'Read 10 pages'],
  ['💧', 'Drink water'],
  ['🚶', 'Walk 20 min'],
] as const

export function HabitList(props: Props) {
  const { rows, today, todayKey, loading } = props
  const fileInput = useRef<HTMLInputElement>(null)
  const done = rows.filter((r) => r.doneToday).length
  const empty = !loading && rows.length === 0

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) props.onImport(file)
    e.target.value = ''
  }

  return (
    <aside className="card flex flex-col gap-1.5 p-[18px] md:p-7" aria-labelledby="today-title">
      <div className="mb-2 flex items-center justify-between">
        <h2 id="today-title" className="label">
          Today · {format(today, 'EEE d MMM')}
        </h2>
        {!loading && rows.length > 0 && (
          <span className="mono ink text-xs">
            {done} of {rows.length} done
          </span>
        )}
      </div>

      {loading &&
        [0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex h-[68px] items-center gap-3.5" aria-hidden="true">
            <div className="sk h-7 w-7 rounded-[9px]" />
            <div className="sk h-10 w-10 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="sk h-3 w-[70%]" />
              <div className="sk h-2.5 w-[40%]" />
            </div>
          </div>
        ))}

      {empty && (
        <div className="state px-2 py-7">
          <div className="orb">
            <Icon name="flame" size="l" />
          </div>
          <h3>No habits yet</h3>
          <p>Start small. One habit you can do in under five minutes beats five you skip.</p>
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map(([emoji, name]) => (
              <button
                key={name}
                type="button"
                className="chip"
                onClick={() => props.onQuickAdd(name, emoji)}
              >
                <span aria-hidden="true">{emoji}</span> {name}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary mt-1.5" onClick={props.onAdd}>
            Add your first habit
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={props.onSample}>
            Or explore with sample data
          </button>
        </div>
      )}

      {!loading && rows.length > 0 && (
        <ul className="m-0 list-none p-0">
          {rows.map(({ habit, doneToday, current, best }, i) => (
            <li
              key={habit.id}
              className={`flex min-h-[68px] items-center gap-3.5 ${i ? 'border-t border-border' : ''}`}
            >
              <button
                type="button"
                className="cb"
                role="checkbox"
                aria-checked={doneToday}
                aria-label={`Done today: ${habit.name}`}
                onClick={() => props.onToggle(habit.id, todayKey)}
              >
                <Icon name="check" size="s" strokeWidth={3} />
              </button>
              <div
                className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-surface-2 text-xl"
                aria-hidden="true"
              >
                {habit.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{habit.name}</div>
                <div className="mono muted text-[11px]">Every day</div>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span
                  className={`inline-flex items-center gap-1 font-bold ${current > 0 ? 'text-ink' : 'text-muted'}`}
                  title="Current streak"
                >
                  <Icon name="flame" size="s" fill />
                  <span className="mono">{current}</span>
                  <span className="sr-only">day current streak,</span>
                </span>
                <span className="mono muted text-[11px]">best {best}</span>
              </div>
              <button
                type="button"
                className="btn btn-icon btn-sm btn-ghost -mr-2"
                aria-label={`Edit ${habit.name}`}
                onClick={() => props.onEdit(habit)}
              >
                <Icon name="pencil" size="s" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && (
        <>
          <div className="divider mt-1.5" />
          <div className="-ml-3 flex flex-wrap items-center gap-1 pt-2">
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={props.onExport}
              disabled={rows.length === 0}
            >
              <Icon name="download" size="s" />
              Export
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => fileInput.current?.click()}
            >
              <Icon name="upload" size="s" />
              Import
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={onFile}
            />
          </div>
          <p
            role="status"
            className={`text-[13px] ${props.importMessage?.kind === 'error' ? 'text-danger' : 'muted'}`}
          >
            {props.importMessage?.text ??
              'Your data stays in this browser. Export a backup any time.'}
          </p>
        </>
      )}
    </aside>
  )
}
