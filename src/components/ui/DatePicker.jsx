import { memo, useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'

const pad = (n) => String(n).padStart(2, '0')
const keyOf = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d)
const todayKey = () => { const t = new Date(); return keyOf(t.getFullYear(), t.getMonth(), t.getDate()) }
const parseKey = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]) }
const WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export const Calendar = memo(function Calendar({ value, onSelect, min, max, weekStart = 0, markers }) {
  const init = value ? parseKey(value) : new Date()
  const [view, setView] = useState({ y: init.getFullYear(), m: init.getMonth() })
  const today = todayKey()

  const cells = useMemo(() => {
    const lead = (new Date(view.y, view.m, 1).getDay() - weekStart + 7) % 7
    const dim = new Date(view.y, view.m + 1, 0).getDate()
    const out = []
    for (let i = 0; i < lead; i++) out.push(null)
    for (let d = 1; d <= dim; d++) out.push(keyOf(view.y, view.m, d))
    return out
  }, [view, weekStart])

  const shift = (n) => setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } })
  const title = new Date(view.y, view.m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const prevLast = new Date(view.y, view.m, 0)
  const nextFirst = new Date(view.y, view.m + 1, 1)
  const prevDisabled = !!min && keyOf(prevLast.getFullYear(), prevLast.getMonth(), prevLast.getDate()) < min
  const nextDisabled = !!max && keyOf(nextFirst.getFullYear(), nextFirst.getMonth(), 1) > max
  const hasMark = (k) => !!markers && (markers instanceof Set ? markers.has(k) : !!markers[k])

  return (
    <div>
      <div className="cal-head">
        <Button variant="ghost" size="sm" iconOnly icon={ChevronLeft} aria-label="Previous month" disabled={prevDisabled} onClick={() => shift(-1)} />
        <span className="cal-title" aria-live="polite">{title}</span>
        <Button variant="ghost" size="sm" iconOnly icon={ChevronRight} aria-label="Next month" disabled={nextDisabled} onClick={() => shift(1)} />
      </div>
      <div className="cal-grid" key={view.y + '-' + view.m}>
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="cal-wd" aria-hidden="true">{WD[(weekStart + i) % 7]}</div>)}
        {cells.map((k, i) => {
          if (!k) return <div key={'e' + i} />
          const off = (!!min && k < min) || (!!max && k > max)
          const cls = 'cal-day' + (k === today ? ' is-today' : '') + (k === value ? ' is-selected' : '') + (hasMark(k) ? ' has-mark' : '')
          return (
            <button key={k} type="button" className={cls} disabled={off} aria-pressed={k === value} data-tap
              aria-label={parseKey(k).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              onClick={() => onSelect(k)}>{Number(k.slice(8))}</button>
          )
        })}
      </div>
    </div>
  )
})

export default function DatePicker({ value, onChange, min, max, weekStart = 0, label, markers, ariaLabel }) {
  const [open, setOpen] = useState(false)
  const shown = value ? parseKey(value).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Pick a date'
  const today = todayKey()
  const todayOk = (!min || today >= min) && (!max || today <= max)
  const pick = (k) => { onChange(k); setOpen(false) }
  return (
    <div className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <button type="button" className="input select-trigger" aria-haspopup="dialog" aria-label={ariaLabel || label || 'Choose date'}
        data-tap onClick={() => setOpen(true)}>
        <CalendarDays size={18} aria-hidden="true" />
        <span className="select-value">{shown}</span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Select date"
        footer={<>
          <Button disabled={!todayOk} onClick={() => pick(today)}>Today</Button>
          <Button variant="primary" onClick={() => setOpen(false)}>Done</Button>
        </>}>
        <Calendar value={value} onSelect={pick} min={min} max={max} weekStart={weekStart} markers={markers} />
      </Modal>
    </div>
  )
}
