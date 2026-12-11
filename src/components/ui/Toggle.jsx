import { memo } from 'react'

function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button type="button" role="switch" className="toggle" aria-checked={!!checked} aria-label={label}
      disabled={disabled} data-tap onClick={() => onChange(!checked)}>
      <span className="toggle-thumb" />
    </button>
  )
}
export default memo(Toggle)
