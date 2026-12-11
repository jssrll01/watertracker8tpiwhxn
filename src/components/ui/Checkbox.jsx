import { memo } from 'react'
import { Check } from 'lucide-react'

function Checkbox({ checked, onChange, children, label }) {
  return (
    <button type="button" role="checkbox" className="check" aria-checked={!!checked}
      aria-label={label || (typeof children === 'string' ? children : undefined)} data-tap
      onClick={() => onChange(!checked)}>
      <span className="check-box"><Check size={16} strokeWidth={3} aria-hidden="true" /></span>
      {children ? <span>{children}</span> : null}
    </button>
  )
}
export default memo(Checkbox)
