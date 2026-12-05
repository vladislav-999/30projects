import { format } from 'date-fns'
import {
  memo,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { DAYS, WEEKS, type HeatCell, type Heatmap as HeatmapData } from '../lib/heatmap'

const LABEL_W = 30
const MONTH_H = 19
const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', '']

function describe(cell: HeatCell) {
  const day = format(cell.date, 'EEE, d MMM')
  if (cell.count === 0) return `No check-ins · ${day}`
  return `${cell.count} check-in${cell.count === 1 ? '' : 's'} · ${day}`
}

interface GridProps {
  cells: HeatCell[]
  months: HeatmapData['months']
  cell: number
  loading: boolean
  todayIndex: number
}

/**
 * The 371 squares. Memoised on its props, so moving the mouse (which only changes the
 * tooltip) never re-renders the grid — only new check-ins or a new day do.
 */
const Grid = memo(function Grid({ cells, months, cell, loading, todayIndex }: GridProps) {
  const step = cell + 3
  return (
    <>
      {months.map((m) => (
        <text
          key={`${m.week}-${m.label}`}
          x={LABEL_W + m.week * step}
          y={11}
          className="fill-muted font-mono"
          fontSize={10}
        >
          {m.label}
        </text>
      ))}
      {WEEKDAY_LABELS.map((label, i) =>
        label ? (
          <text
            key={label}
            x={0}
            y={MONTH_H + i * step + cell - 3}
            className="fill-muted font-mono"
            fontSize={10}
          >
            {label}
          </text>
        ) : null,
      )}
      {cells.map((c, i) =>
        c.future ? null : (
          <rect
            key={c.key}
            data-i={i}
            x={LABEL_W + c.week * step}
            y={MONTH_H + c.weekday * step}
            width={cell}
            height={cell}
            rx={3.5}
            className={loading ? 'lvsk' : `lv${c.level}`}
          />
        ),
      )}
      {!loading && todayIndex >= 0 && (
        <rect
          x={LABEL_W + (cells[todayIndex]?.week ?? 0) * step - 1.5}
          y={MONTH_H + (cells[todayIndex]?.weekday ?? 0) * step - 1.5}
          width={cell + 3}
          height={cell + 3}
          rx={4.5}
          className="hm-now"
          pointerEvents="none"
        />
      )}
    </>
  )
})

interface Props {
  heatmap: HeatmapData
  cell: number
  loading: boolean
  label: string
}

export function Heatmap({ heatmap, cell, loading, label }: Props) {
  const { cells, months } = heatmap
  const [active, setActive] = useState<number | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const step = cell + 3
  const width = LABEL_W + WEEKS * step - 3
  const height = MONTH_H + DAYS * step - 3
  const todayIndex = cells.findLastIndex((c) => !c.future)

  // Start scrolled to the newest weeks when the grid is wider than the card.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [cell])

  const onPointerOver = (e: PointerEvent<SVGSVGElement>) => {
    const i = (e.target as SVGElement).dataset?.i
    if (i !== undefined) setActive(Number(i))
  }

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, number> = {
      ArrowLeft: -DAYS,
      ArrowRight: DAYS,
      ArrowUp: -1,
      ArrowDown: 1,
    }
    const from = active ?? todayIndex
    let next: number
    if (e.key in moves) next = from + (moves[e.key] ?? 0)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = todayIndex
    else if (e.key === 'Escape') {
      setActive(null)
      return
    } else return
    e.preventDefault()
    setActive(Math.max(0, Math.min(todayIndex, next)))
  }

  const activeCell = active !== null && !loading ? cells[active] : undefined
  const tipX = activeCell ? LABEL_W + activeCell.week * step + cell / 2 : 0
  const tipY = activeCell ? MONTH_H + activeCell.weekday * step - 6 : 0
  const nearRight = activeCell ? activeCell.week > WEEKS - 8 : false
  const nearLeft = activeCell ? activeCell.week < 6 : false

  return (
    <div
      ref={scroller}
      className="-mx-1 overflow-x-auto overflow-y-visible px-1 pt-10 pb-1.5 -mt-10"
    >
      <div className="relative inline-block">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label={`${label}. Use the arrow keys to read each day.`}
          tabIndex={loading ? -1 : 0}
          className="block rounded-md"
          onPointerOver={onPointerOver}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive((a) => a ?? todayIndex)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          <Grid
            cells={cells}
            months={months}
            cell={cell}
            loading={loading}
            todayIndex={todayIndex}
          />
          {activeCell && (
            <rect
              x={tipX - cell / 2 - 1.5}
              y={tipY + 6 - 1.5}
              width={cell + 3}
              height={cell + 3}
              rx={4.5}
              className="hm-active"
              pointerEvents="none"
            />
          )}
        </svg>
        {activeCell && (
          <div
            className="tip"
            style={{
              left: tipX,
              top: tipY,
              transform: `translate(${nearRight ? '-90%' : nearLeft ? '-10%' : '-50%'}, -100%)`,
            }}
          >
            {describe(activeCell)}
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {activeCell ? describe(activeCell) : ''}
        </p>
      </div>
    </div>
  )
}
