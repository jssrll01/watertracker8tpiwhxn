import { useMemo, useState } from 'react'
import { Flame, Minus, Moon, Sun, Sunrise, Sunset, TrendingDown, TrendingUp } from 'lucide-react'
import { Segmented, StateView } from '../components/ui/index.js'
import PageHeader from '../components/PageHeader.jsx'
import StatusPill from '../components/StatusPill.jsx'
import StorageNotice from '../components/StorageNotice.jsx'
import BarChart from '../components/charts/BarChart.jsx'
import { useData, useDerived } from '../store/AppStore.jsx'
import useStats from '../hooks/useStats.js'
import { MONTHS_SHORT, WEEKDAYS_SHORT, addDays, daysInMonth, diffDays, formatDay, keyOf, parseKey, rangeKeys, startOfWeek } from '../utils/date.js'
import { formatVolume } from '../utils/units.js'
import { getDrink } from '../utils/drinks.js'
import { STAT_CARDS } from '../utils/constants.js'
import { navigate } from '../utils/router.js'

const RANGES = [{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]
const BUCKETS = [
  { id: 'morning', label: 'Morning', hint: '5 AM to noon', icon: Sunrise },
  { id: 'afternoon', label: 'Afternoon', hint: 'Noon to 5 PM', icon: Sun },
  { id: 'evening', label: 'Evening', hint: '5 PM to 10 PM', icon: Sunset },
  { id: 'night', label: 'Night', hint: '10 PM to 5 AM', icon: Moon },
]
const bucketOf = (h) => (h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night')

function StatCard({ label, value, sub, icon: Icon, tone }) {
  return (
    <div className="card stat-card">
      <span className="upper">{label}</span>
      <div className={'stat-val sm num' + (tone ? ' ' + tone : '')}>{Icon ? <Icon size={20} aria-hidden="true" className="stat-ico" /> : null}{value}</div>
      <span className="t-small t-muted">{sub}</span>
    </div>
  )
}

function Dist({ icon: Icon, label, share, value }) {
  return (
    <div className="dist-row">
      <span className="dist-lbl">{Icon ? <Icon size={18} aria-hidden="true" /> : null}{label}</span>
      <div className="bar"><div className="bar-fill" style={{ '--p': share }} /></div>
      <span className="t-small num dist-val">{value}</span>
    </div>
  )
}

export default function Stats() {
  const { entries, settings } = useData()
  const { days, goalFor } = useDerived()
  const s = useStats()
  const today = s.today
  const { unit, weekStart } = settings
  const [range, setRange] = useState('week')
  const [sel, setSel] = useState(null)

  const model = useMemo(() => {
    const d0 = parseKey(today)
    const y = d0.getFullYear()
    const m = d0.getMonth()
    let keys
    if (range === 'week') keys = rangeKeys(startOfWeek(today, weekStart), 7)
    else if (range === 'month') keys = rangeKeys(keyOf(y, m, 1), daysInMonth(y, m))
    else keys = rangeKeys(keyOf(y, 0, 1), diffDays(keyOf(y + 1, 0, 1), keyOf(y, 0, 1)))
    const active = keys.filter((k) => k <= today)
    const tot = (k) => (days.has(k) ? days.get(k).total : 0)

    let chart
    if (range === 'year') {
      chart = MONTHS_SHORT.map((lab, mi) => {
        const ks = keys.filter((k) => Number(k.slice(5, 7)) === mi + 1)
        const el = ks.filter((k) => k <= today)
        const sum = el.reduce((x, k) => x + tot(k), 0)
        const g = ks.reduce((x, k) => x + goalFor(k), 0) / ks.length
        return { label: lab, value: el.length ? sum / el.length : 0, goal: g, future: !el.length,
          full: formatDay(ks[0], { month: 'long', year: 'numeric' }) + ' (daily average)' }
      })
    } else {
      chart = keys.map((k, i) => ({
        label: range === 'week' ? WEEKDAYS_SHORT[parseKey(k).getDay()] : String(i + 1),
        showLabel: range === 'week' ? true : (i === 0 || (i + 1) % 5 === 0),
        value: tot(k), goal: goalFor(k), future: k > today,
        full: formatDay(k, { weekday: 'long', month: 'long', day: 'numeric' }),
      }))
    }

    const sum = active.reduce((x, k) => x + tot(k), 0)
    let best = { key: null, total: 0 }
    active.forEach((k) => { const t = tot(k); if (t > best.total) best = { key: k, total: t } })
    const hits = active.filter((k) => days.has(k) && days.get(k).total >= goalFor(k)).length
    const tod = { morning: 0, afternoon: 0, evening: 0, night: 0 }
    const types = {}
    active.forEach((k) => {
      const d = days.get(k)
      if (!d) return
      d.entries.forEach((e) => {
        tod[bucketOf(new Date(e.ts).getHours())] += e.ml * (e.factor || 1)
        types[e.type] = (types[e.type] || 0) + e.ml
      })
    })

    const ts = startOfWeek(today, weekStart)
    const n = diffDays(today, ts) + 1
    const cur = rangeKeys(ts, n).reduce((x, k) => x + tot(k), 0)
    const prev = rangeKeys(addDays(ts, -7), n).reduce((x, k) => x + tot(k), 0)

    return { chart, active, sum, avg: active.length ? sum / active.length : 0, best, hits,
      rate: active.length ? hits / active.length : 0, tod, types, cur, prev }
  }, [range, today, weekStart, days, goalFor])

  const changeRange = (v) => { setRange(v); setSel(null) }

  if (!entries.length) {
    return (
      <>
        <PageHeader title="Stats" subtitle="Your hydration trends" right={<StatusPill />} />
        <StateView kind="empty" title="No data yet" text="Log a few drinks and your charts will appear here."
          action={{ label: 'Log a drink', onClick: () => navigate('/') }} />
      </>
    )
  }

  const picked = sel !== null ? model.chart[sel] : null
  const caption = picked
    ? picked.full + ': ' + (picked.future ? 'upcoming' : formatVolume(picked.value, unit))
    : 'Tap a bar for details'
  const delta = model.prev > 0 ? (model.cur - model.prev) / model.prev : null
  const DeltaIcon = delta === null || Math.abs(delta) < 0.005 ? Minus : delta > 0 ? TrendingUp : TrendingDown
  const todTotal = BUCKETS.reduce((x, b) => x + model.tod[b.id], 0)
  const typeList = Object.keys(model.types).sort((x, y) => model.types[y] - model.types[x])
  const typeTotal = typeList.reduce((x, k) => x + model.types[k], 0)
  const n = model.active.length

  const cards = {
    average: () => <StatCard label="Average per day" value={formatVolume(model.avg, unit)} sub={'Across ' + n + (n === 1 ? ' day' : ' days')} />,
    total: () => <StatCard label="Total intake" value={formatVolume(model.sum, unit)} sub={'In this ' + range} />,
    best: () => <StatCard label="Best day" value={formatVolume(model.best.total, unit)} sub={model.best.key ? formatDay(model.best.key) : 'No data yet'} />,
    hitrate: () => <StatCard label="Goal hit rate" value={Math.round(model.rate * 100) + '%'} sub={model.hits + ' of ' + n + ' days'} />,
    streak: () => <StatCard label="Streaks" icon={Flame} value={s.streak.current + (s.streak.current === 1 ? ' day' : ' days')} sub={'Best: ' + s.streak.best} />,
    compare: () => (
      <StatCard label="Vs last week" icon={DeltaIcon} tone={delta === null ? '' : delta > 0.005 ? 'is-up' : delta < -0.005 ? 'is-down' : ''}
        value={delta === null ? 'No data' : (delta > 0 ? '+' : '') + Math.round(delta * 100) + '%'}
        sub={formatVolume(model.cur, unit) + ' vs ' + formatVolume(model.prev, unit)} />
    ),
    timeofday: () => (
      <div className="card stack span-2">
        <h2 className="t-h2">Time of day</h2>
        {todTotal ? BUCKETS.map((b) => (
          <Dist key={b.id} icon={b.icon} label={b.label} share={model.tod[b.id] / todTotal} value={Math.round((model.tod[b.id] / todTotal) * 100) + '%'} />
        )) : <p className="t-small t-muted">No drinks in this range yet.</p>}
      </div>
    ),
    drinks: () => (
      <div className="card stack span-2">
        <h2 className="t-h2">Drink types</h2>
        {typeList.length ? typeList.map((k) => {
          const d = getDrink(k)
          return <Dist key={k} icon={d.icon} label={d.label} share={model.types[k] / typeTotal} value={formatVolume(model.types[k], unit)} />
        }) : <p className="t-small t-muted">No drinks in this range yet.</p>}
      </div>
    ),
  }
  const shown = STAT_CARDS.filter((c) => settings.statCards.indexOf(c.id) >= 0)

  return (
    <>
      <PageHeader title="Stats" subtitle="Your hydration trends" right={<StatusPill />} />
      <div className="stack-lg">
        <StorageNotice />
        <Segmented ariaLabel="Range" value={range} onChange={changeRange} options={RANGES} />
        <section className="card stack">
          <div className="row spread">
            <h2 className="t-h2">{range === 'year' ? 'Daily average by month' : 'Intake'}</h2>
          </div>
          <p className="t-small t-muted chart-cap" aria-live="polite">{caption}</p>
          <BarChart key={range} data={model.chart} selected={sel} onSelect={(i) => setSel(sel === i ? null : i)}
            ariaLabel={'Intake chart for this ' + range} />
          <p className="t-small t-faint">Dashed line marks your goal. Solid bars reached it.</p>
        </section>
        {shown.length ? (
          <div className="grid-2 stagger">{shown.map((c) => <Fragment2 key={c.id}>{cards[c.id]()}</Fragment2>)}</div>
        ) : (
          <p className="t-small t-muted center">No stat cards selected. Choose some in Settings.</p>
        )}
      </div>
    </>
  )
}

function Fragment2({ children }) { return children }
