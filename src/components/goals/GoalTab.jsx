import { useMemo, useState } from 'react'
import { Check, Minus, Plus, RotateCcw } from 'lucide-react'
import { Button, Segmented, Select, Slider, TextField, Toggle, useToast } from '../ui/index.js'
import SettingRow from '../SettingRow.jsx'
import { useActions, useData } from '../../store/AppStore.jsx'
import { ACTIVITY, calcGoal } from '../../utils/hydration.js'
import { WEEKDAYS, WEEKDAYS_SHORT } from '../../utils/date.js'
import { formatVolume, unitShort } from '../../utils/units.js'

const ACT_OPTIONS = ACTIVITY.map((x) => ({ value: x.value, label: x.label }))
const W_UNITS = [{ value: 'kg', label: 'Kilograms' }, { value: 'lb', label: 'Pounds' }]
const clampGoal = (v) => Math.min(10000, Math.max(500, v))

export default function GoalTab() {
  const { profile, goals, settings } = useData()
  const a = useActions()
  const toast = useToast()
  const { unit, weekStart } = settings
  const [weight, setWeight] = useState(String(profile.weight))
  const [wUnit, setWUnit] = useState(profile.weightUnit === 'lb' ? 'lb' : 'kg')
  const [age, setAge] = useState(Number(profile.age) || 30)
  const [activity, setActivity] = useState(profile.activity || 'moderate')
  const [hot, setHot] = useState(!!profile.hot)
  const [workout, setWorkout] = useState(!!profile.workout)

  const lo = wUnit === 'kg' ? 20 : 44
  const hi = wUnit === 'kg' ? 300 : 660
  const n = parseFloat(weight)
  const w = Number.isFinite(n) && n >= lo && n <= hi ? n : null
  const calc = useMemo(
    () => (w ? calcGoal({ weight: w, weightUnit: wUnit, age, activity, hot, workout }) : null),
    [w, wUnit, age, activity, hot, workout]
  )

  const changeUnit = (u) => {
    if (u === wUnit) return
    if (Number.isFinite(n)) setWeight(String(Math.round((u === 'lb' ? n * 2.20462 : n / 2.20462) * 10) / 10))
    setWUnit(u)
  }
  const apply = () => {
    if (!calc) return
    a.setProfile({ weight: w, weightUnit: wUnit, age, activity, hot, workout })
    a.setGoals({ daily: calc, custom: false })
    toast.success('Daily goal set to ' + formatVolume(calc, unit))
  }
  const setDay = (idx, v) => {
    const next = goals.weekday.slice()
    next[idx] = v === null ? null : clampGoal(v)
    a.setGoals({ weekday: next })
  }
  const order = Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7)

  return (
    <div className="stack-lg">
      <section className="card stack">
        <div>
          <h2 className="t-h2">Goal calculator</h2>
          <p className="t-small t-muted">A general estimate from your weight, age and activity.</p>
        </div>
        <div className="stack-sm">
          <TextField label="Weight" type="number" inputMode="decimal" value={weight} suffix={wUnit}
            error={w ? '' : 'Enter a weight between ' + lo + ' and ' + hi + ' ' + wUnit + '.'}
            onChange={(e) => setWeight(e.target.value)} />
          <Segmented ariaLabel="Weight unit" value={wUnit} onChange={changeUnit} options={W_UNITS} />
        </div>
        <Slider label="Age" min={10} max={90} step={1} value={age} onChange={setAge} format={(v) => v + ' years'} />
        <Select label="Activity level" value={activity} onChange={setActivity} options={ACT_OPTIONS} />
        <div>
          <SettingRow label="Hot weather" desc="Adds extra for heat and sweating">
            <Toggle label="Hot weather" checked={hot} onChange={setHot} />
          </SettingRow>
          <SettingRow label="Workout days" desc="Adds extra for regular training">
            <Toggle label="Workout days" checked={workout} onChange={setWorkout} />
          </SettingRow>
        </div>
        <div className="suggest stack-sm">
          <span className="upper">Suggested goal</span>
          <div className="hero-total" style={{ justifyContent: 'center' }}>
            {calc ? formatVolume(calc, unit, false) : '--'}<small>{unitShort(unit)}</small>
          </div>
          <span className="t-small t-muted">Current goal: {formatVolume(goals.daily, unit)}{goals.custom ? ' (custom)' : ''}</span>
        </div>
        <Button variant="primary" icon={Check} block disabled={!calc} onClick={apply}>Apply suggested goal</Button>
      </section>

      <section className="card stack">
        <div>
          <h2 className="t-h2">Custom daily goal</h2>
          <p className="t-small t-muted">Set your own target. Changes save instantly.</p>
        </div>
        <Slider label="Daily goal" min={500} max={6000} step={50}
          value={Math.min(6000, Math.max(500, goals.daily))}
          onChange={(v) => a.setGoals({ daily: v, custom: true })}
          format={(v) => formatVolume(v, unit)} />
      </section>

      <section className="card stack-sm">
        <SettingRow label="Different goal per weekday" desc="Useful if training days need more water">
          <Toggle label="Different goal per weekday" checked={goals.useWeekday} onChange={(v) => a.setGoals({ useWeekday: v })} />
        </SettingRow>
        {goals.useWeekday ? (
          <div>
            {order.map((idx) => {
              const own = goals.weekday[idx]
              const cur = own || goals.daily
              return (
                <div className="stepper-row" key={idx}>
                  <span className="stepper-day" title={WEEKDAYS[idx]}>{WEEKDAYS_SHORT[idx]}</span>
                  <div className="stepper">
                    <Button size="sm" iconOnly icon={Minus} aria-label={'Decrease ' + WEEKDAYS[idx] + ' goal'} onClick={() => setDay(idx, cur - 100)} />
                    <span className="stepper-val num">{formatVolume(cur, unit)}</span>
                    <Button size="sm" iconOnly icon={Plus} aria-label={'Increase ' + WEEKDAYS[idx] + ' goal'} onClick={() => setDay(idx, cur + 100)} />
                  </div>
                  <Button size="sm" variant="ghost" iconOnly icon={RotateCcw} aria-label={'Use daily goal for ' + WEEKDAYS[idx]}
                    disabled={!own} onClick={() => setDay(idx, null)} />
                </div>
              )
            })}
            <p className="t-small t-faint" style={{ marginTop: 'var(--s-3)' }}>Days without their own value use your daily goal.</p>
          </div>
        ) : null}
      </section>
    </div>
  )
}
