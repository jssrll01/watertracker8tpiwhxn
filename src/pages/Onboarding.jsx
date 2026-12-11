import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Droplets } from 'lucide-react'
import { Button, Segmented, Select, Slider, TextField, Toggle } from '../components/ui/index.js'
import AvatarPicker from '../components/AvatarPicker.jsx'
import SettingRow from '../components/SettingRow.jsx'
import { useActions } from '../store/AppStore.jsx'
import { ACTIVITY, calcGoal } from '../utils/hydration.js'
import { UNITS, formatVolume } from '../utils/units.js'
import { navigate } from '../utils/router.js'

const ACT_OPTIONS = ACTIVITY.map((x) => ({ value: x.value, label: x.label }))

export default function Onboarding() {
  const a = useActions()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('User')
  const [weight, setWeight] = useState('70')
  const [wUnit, setWUnit] = useState('kg')
  const [age, setAge] = useState(30)
  const [activity, setActivity] = useState('moderate')
  const [hot, setHot] = useState(false)
  const [workout, setWorkout] = useState(false)
  const [unit, setUnit] = useState('ml')
  const [override, setOverride] = useState(null)

  const w = useMemo(() => { const n = parseFloat(weight); return Number.isFinite(n) && n >= 20 && n <= 400 ? n : (wUnit === 'kg' ? 70 : 154) }, [weight, wUnit])
  const calc = useMemo(() => calcGoal({ weight: w, weightUnit: wUnit, age, activity, hot, workout }), [w, wUnit, age, activity, hot, workout])
  const goal = override !== null ? override : calc

  const finish = () => {
    a.setSettings({ name: name.trim(), avatar, unit })
    a.setProfile({ weight: w, weightUnit: wUnit, age, activity, hot, workout, onboarded: true })
    a.setGoals({ daily: goal, custom: override !== null })
    navigate('/', { replace: true })
  }
  const skip = () => { a.setProfile({ onboarded: true }); navigate('/', { replace: true }) }

  return (
    <div className="onb">
      <div className="steps" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
      <div className="onb-body page-enter" key={step}>
        {step === 0 ? (
          <div className="stack-lg">
            <span className="onb-logo"><Droplets size={30} aria-hidden="true" /></span>
            <div className="stack-sm">
              <h1 className="t-title">Welcome to Water Intake Tracker</h1>
              <p className="t-muted">Build a steady hydration habit. Let us set up your profile in three quick steps.</p>
            </div>
            <TextField label="What should we call you?" value={name} maxLength={24} placeholder="Your name" onChange={(e) => setName(e.target.value)} />
            <div className="stack-sm">
              <span className="field-label">Pick an avatar</span>
              <AvatarPicker value={avatar} onChange={setAvatar} />
            </div>
          </div>
        ) : null}
        {step === 1 ? (
          <div className="stack-lg">
            <div className="stack-sm">
              <h1 className="t-title">About you</h1>
              <p className="t-muted">We use this only to suggest a daily goal. It never leaves your device.</p>
            </div>
            <div className="stack-sm">
              <TextField label="Weight" type="number" inputMode="decimal" value={weight} suffix={wUnit} onChange={(e) => setWeight(e.target.value)} />
              <Segmented ariaLabel="Weight unit" value={wUnit} onChange={(v) => { setWUnit(v); setWeight(v === 'kg' ? '70' : '154') }}
                options={[{ value: 'kg', label: 'Kilograms' }, { value: 'lb', label: 'Pounds' }]} />
            </div>
            <Slider label="Age" min={10} max={90} step={1} value={age} onChange={setAge} format={(v) => v + ' years'} />
            <Select label="Activity level" value={activity} onChange={setActivity} options={ACT_OPTIONS} />
          </div>
        ) : null}
        {step === 2 ? (
          <div className="stack-lg">
            <div className="stack-sm">
              <h1 className="t-title">Your daily goal</h1>
              <p className="t-muted">Based on your profile. Adjust it any time later in Goals.</p>
            </div>
            <div className="card center stack-sm">
              <span className="upper">Suggested goal</span>
              <div className="hero-total" style={{ justifyContent: 'center' }}>{formatVolume(goal, unit, false)}<small>{unit === 'ml' ? 'ml' : unit === 'oz' ? 'fl oz' : 'cups'}</small></div>
            </div>
            <Slider label="Fine-tune" min={1000} max={5000} step={50} value={goal} onChange={setOverride} format={(v) => formatVolume(v, unit)} />
            <div>
              <SettingRow label="Hot climate" desc="Adds a little for sweating"><Toggle label="Hot climate" checked={hot} onChange={(v) => { setHot(v); setOverride(null) }} /></SettingRow>
              <SettingRow label="Regular workouts" desc="Adds extra for training days"><Toggle label="Regular workouts" checked={workout} onChange={(v) => { setWorkout(v); setOverride(null) }} /></SettingRow>
            </div>
            <Select label="Units" value={unit} onChange={setUnit} options={UNITS} />
          </div>
        ) : null}
      </div>
      <div className="onb-foot">
        {step === 0 ? <Button variant="ghost" onClick={skip}>Skip setup</Button> : <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(step - 1)}>Back</Button>}
        {step < 2
          ? <Button variant="primary" iconRight={ArrowRight} onClick={() => setStep(step + 1)}>Continue</Button>
          : <Button variant="primary" icon={Check} onClick={finish}>Start tracking</Button>}
      </div>
    </div>
  )
}
