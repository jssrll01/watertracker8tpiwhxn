import { useCallback, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, LayoutGrid, List, Plus, X } from 'lucide-react'
import { Button, DatePicker, Segmented, Select, StateView, TextField, useToast } from '../components/ui/index.js'
import PageHeader from '../components/PageHeader.jsx'
import StatusPill from '../components/StatusPill.jsx'
import StorageNotice from '../components/StorageNotice.jsx'
import EntryList from '../components/EntryList.jsx'
import EntryEditor from '../components/EntryEditor.jsx'
import MonthHeatmap from '../components/charts/MonthHeatmap.jsx'
import { useActions, useData, useDerived } from '../store/AppStore.jsx'
import useDebounce from '../hooks/useDebounce.js'
import useToday from '../hooks/useToday.js'
import { DRINK_OPTIONS, getDrink } from '../utils/drinks.js'
import { addDays, dateKey, formatDay, parseKey, relativeDay } from '../utils/date.js'
import { formatVolume } from '../utils/units.js'

const EMPTY = []
const MODES = [{ value: 'day', label: 'Day', icon: List }, { value: 'month', label: 'Month', icon: LayoutGrid }]
const TYPE_OPTIONS = [{ value: 'all', label: 'All drinks' }].concat(DRINK_OPTIONS)

export default function History() {
  const { entries, settings } = useData()
  const { days, goalFor } = useDerived()
  const a = useActions()
  const toast = useToast()
  const today = useToday()
  const { unit, timeFormat, weekStart } = settings

  const [mode, setMode] = useState('day')
  const [sel, setSel] = useState(today)
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [editor, setEditor] = useState(null)
  const [view, setView] = useState(() => { const d = parseKey(today); return { y: d.getFullYear(), m: d.getMonth() } })

  const q = useDebounce(query, 250).trim().toLowerCase()
  const filtering = q !== '' || type !== 'all'
  const markers = useMemo(() => new Set(days.keys()), [days])

  const results = useMemo(() => {
    if (!filtering) return null
    const out = []
    for (let i = entries.length - 1; i >= 0 && out.length < 100; i--) {
      const e = entries[i]
      if (type !== 'all' && e.type !== type) continue
      if (q && getDrink(e.type).label.toLowerCase().indexOf(q) < 0 && String(e.note || '').toLowerCase().indexOf(q) < 0) continue
      out.push(e)
    }
    const groups = []
    for (const e of out) {
      const k = dateKey(e.ts)
      const g = groups[groups.length - 1]
      if (g && g.key === k) g.entries.push(e)
      else groups.push({ key: k, entries: [e] })
    }
    return { groups, count: out.length }
  }, [filtering, entries, q, type])

  const edit = useCallback((e) => setEditor({ entry: e }), [])
  const del = useCallback((e) => {
    a.deleteEntry(e.id)
    toast.info('Entry deleted', { action: { label: 'Undo', onClick: () => a.restoreEntry(e) } })
  }, [a, toast])

  const pickDay = (k) => { setSel(k); setMode('day'); setQuery(''); setType('all') }
  const changeMode = (v) => {
    setMode(v)
    if (v === 'month') { const d = parseKey(sel); setView({ y: d.getFullYear(), m: d.getMonth() }) }
  }
  const shiftMonth = useCallback((n) => setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } }), [])
  const clearFilters = () => { setQuery(''); setType('all') }

  const day = days.get(sel)
  const dayEntries = day ? day.entries : EMPTY
  const total = day ? day.total : 0
  const goal = goalFor(sel)
  const pct = goal ? total / goal : 0

  return (
    <>
      <PageHeader title="History" subtitle="Browse and edit past days" right={<StatusPill />} />
      <div className="stack-lg">
        <StorageNotice />
        <Segmented ariaLabel="History view" value={mode} onChange={changeMode} options={MODES} />

        {mode === 'month' ? (
          <section className="card">
            <MonthHeatmap view={view} onShift={shiftMonth} days={days} goalFor={goalFor} weekStart={weekStart}
              today={today} selected={sel} onPick={pickDay} unit={unit} />
          </section>
        ) : (
          <>
            <div className="day-nav">
              <Button iconOnly icon={ChevronLeft} aria-label="Previous day" onClick={() => setSel(addDays(sel, -1))} />
              <div className="grow">
                <DatePicker ariaLabel="Choose day" value={sel} onChange={setSel} max={today} weekStart={weekStart} markers={markers} />
              </div>
              <Button iconOnly icon={ChevronRight} aria-label="Next day" disabled={sel >= today} onClick={() => setSel(addDays(sel, 1))} />
            </div>

            <div className="filter-row">
              <TextField aria-label="Search notes and drinks" placeholder="Search notes or drinks" value={query}
                onChange={(e) => setQuery(e.target.value)} />
              <Select ariaLabel="Filter by drink" value={type} onChange={setType} options={TYPE_OPTIONS} />
            </div>

            {results ? (
              <section className="card stack">
                <div className="row spread">
                  <h2 className="t-h2">{results.count} {results.count === 1 ? 'match' : 'matches'}</h2>
                  <Button size="sm" variant="ghost" icon={X} onClick={clearFilters}>Clear</Button>
                </div>
                {results.count === 0 ? (
                  <StateView kind="empty" title="No matches" text="Try a different search or drink type." action={{ label: 'Clear filters', onClick: clearFilters }} />
                ) : results.groups.map((g) => (
                  <div key={g.key} className="stack-sm">
                    <div className="row spread">
                      <span className="upper">{formatDay(g.key, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      <Button size="sm" variant="ghost" onClick={() => pickDay(g.key)}>Open day</Button>
                    </div>
                    <EntryList entries={g.entries} newestFirst={false} unit={unit} timeFormat={timeFormat} onEdit={edit} onDelete={del} />
                  </div>
                ))}
              </section>
            ) : (
              <>
                <section className="card stack-sm">
                  <div className="row spread">
                    <span className="upper">{relativeDay(sel)}</span>
                    <span className="t-small t-muted">{Math.round(pct * 100)}% of goal</span>
                  </div>
                  <div className="hist-total num">{formatVolume(total, unit, false)}<small>of {formatVolume(goal, unit)}</small></div>
                  <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, pct) * 100)}>
                    <div className="bar-fill" style={{ '--p': Math.min(1, pct) }} />
                  </div>
                </section>

                <section className="card stack">
                  <div className="row spread">
                    <h2 className="t-h2">Log</h2>
                    <Button size="sm" icon={Plus} onClick={() => setEditor({ entry: null })}>Add entry</Button>
                  </div>
                  {dayEntries.length ? (
                    <EntryList entries={dayEntries} unit={unit} timeFormat={timeFormat} onEdit={edit} onDelete={del} />
                  ) : (
                    <StateView kind="empty" title="Nothing logged" text="No drinks were recorded on this day."
                      action={{ label: 'Add entry', onClick: () => setEditor({ entry: null }) }} />
                  )}
                </section>
              </>
            )}
          </>
        )}
      </div>
      <EntryEditor open={!!editor} entry={editor ? editor.entry : null} dayKey={sel} onClose={() => setEditor(null)} />
    </>
  )
}
