import { memo } from 'react'

function Segmented({ options, value, onChange, ariaLabel }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="seg" role="radiogroup" aria-label={ariaLabel} style={{ '--n': options.length, '--idx': idx }}>
      <span className="seg-ind" aria-hidden="true" />
      {options.map((o) => {
        const Icon = o.icon
        return (
          <button key={String(o.value)} type="button" role="radio" className="seg-btn" aria-checked={o.value === value}
            data-tap onClick={() => onChange(o.value)}>
            {Icon ? <Icon size={16} aria-hidden="true" /> : null}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
export default memo(Segmented)
