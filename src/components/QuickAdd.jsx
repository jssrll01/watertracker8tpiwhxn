import { memo } from 'react'
import { getIcon } from '../utils/iconMap.js'
import { formatVolume, unitShort } from '../utils/units.js'

function QuickAdd({ presets, unit, onAdd }) {
  if (!presets.length) {
    return <p className="t-small t-muted">No pinned quick-add buttons yet. Pin presets in Settings, or use Custom.</p>
  }
  return (
    <div className="qa-grid">
      {presets.map((p) => {
        const Icon = getIcon(p.icon)
        return (
          <button key={p.id} type="button" className="qa" data-tap onClick={() => onAdd(p.ml)}
            aria-label={'Add ' + (p.label ? p.label + ', ' : '') + formatVolume(p.ml, unit)}>
            <span className="qa-ico"><Icon size={22} aria-hidden="true" /></span>
            <span className="qa-val">{formatVolume(p.ml, unit, false)}</span>
            <span className="qa-unit">{unitShort(unit)}</span>
          </button>
        )
      })}
    </div>
  )
}
export default memo(QuickAdd)
