import Select from './Select.jsx'

const pad = (n) => String(n).padStart(2, '0')
const MINUTES = Array.from({ length: 60 }, (_, i) => ({ value: i, label: pad(i) }))
const AMPM = [{ value: 0, label: 'AM' }, { value: 1, label: 'PM' }]

export default function TimeField({ value, onChange, format = '12', label }) {
  const parts = String(value || '12:00').split(':').map(Number)
  const h = parts[0] || 0
  const m = parts[1] || 0
  const is12 = format === '12'
  const pm = h >= 12 ? 1 : 0
  const hours = is12
    ? Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
    : Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) }))
  const emit = (nh, nm, npm) => {
    const H = is12 ? (nh % 12) + (npm ? 12 : 0) : nh
    onChange(pad(H) + ':' + pad(nm))
  }
  return (
    <div className="field">
      {label ? <span className="field-label">{label}</span> : null}
      <div className="row time-row">
        <Select className="grow" ariaLabel="Hour" value={is12 ? (h % 12) || 12 : h} options={hours} onChange={(v) => emit(v, m, pm)} />
        <Select className="grow" ariaLabel="Minute" value={m} options={MINUTES} onChange={(v) => emit(is12 ? (h % 12) || 12 : h, v, pm)} />
        {is12 ? <Select className="grow" ariaLabel="AM or PM" value={pm} options={AMPM} onChange={(v) => emit((h % 12) || 12, m, v)} /> : null}
      </div>
    </div>
  )
}
