import { memo, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/index.js'
import { WEEKDAYS_SHORT, daysInMonth, formatDay, keyOf, parseKey } from '../../utils/date.js'
import { formatVolume } from '../../utils/units.js'

const levelOf = (total, goal) => {
  if (!total) return 0
  const p = goal ? total / goal : 0
  return p >= 1 ? 4 : p >= 0.67 ? 3 : p >= 0.34 ? 2 : 1
}

function MonthHeatmap({ view, onShift, days, goalFor, weekStart, today, selected, onPick, unit }) {
  const t = parseKey(today)
  const nextDisabled = view.y * 12 + view.m >= t.getFullYear() * 12 + t.getMonth()
  const title = new Date(view.y, view.m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  const model = useMemo(() => {
    const lead = (new Date(view.y, view.m, 1).getDay() - weekStart + 7) % 7
    const dim = daysInMonth(view.y, view.m)
    const cells = []
    let hits = 0
    let elapsed = 0
    for (let i = 0; i < lead; i++) cells.push(null)
    for (let d = 1; d <= dim; d++) {
      const key = keyOf(view.y, view.m, d)
      const day = days.get(key)
      const total = day ? day.total : 0
      const goal = goalFor(key)
      if (key <= today) {
        elapsed += 1
        if (total >= goal) hits += 1
      }
      cells.push({ key, d, total, goal, level: levelOf(total, goal) })
    }
    return { cells, hits, elapsed }
  }, [view, weekStart, days, goalFor, today])

  return (
    <div className="stack">
      <div className="cal-head" style={{ marginBottom: 0 }}>
        <Button variant="ghost" size="sm" iconOnly icon={ChevronLeft} aria-label="Previous month" onClick={() => onShift(-1)} />
        <span className="cal-title" aria-live="polite">{title}</span>
        <Button variant="ghost" size="sm" iconOnly icon={ChevronRight} aria-label="Next month" disabled={nextDisabled} onClick={() => onShift(1)} />
      </div>
      <div className="heat-grid" key={view.y + '-' + view.m}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="heat-wd" aria-hidden="true">{WEEKDAYS_SHORT[(weekStart + i) % 7].charAt(0)}</div>
        ))}
        {model.cells.map((c, i) => {
          if (!c) return <div key={'e' + i} />
          const pct = c.goal ? Math.round((c.total / c.goal) * 100) : 0
          return (
            <button key={c.key} type="button" data-l={c.level} data-tap disabled={c.key > today}
              className={'heat-cell' + (c.key === today ? ' is-today' : '') + (c.key === selected ? ' is-sel' : '')}
              aria-label={formatDay(c.key, { weekday: 'long', month: 'long', day: 'numeric' }) + ': ' + formatVolume(c.total, unit) + ', ' + pct + ' percent of goal'}
              onClick={() => onPick(c.key)}>{c.d}</button>
          )
        })}
      </div>
      <div className="row spread wrap">
        <div className="heat-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => <i key={l} className="heat-sw" data-l={l} />)}
          <span>More</span>
        </div>
        <span className="t-small t-muted">{model.hits} of {model.elapsed} days hit goal</span>
      </div>
    </div>
  )
}
export default memo(MonthHeatmap)
