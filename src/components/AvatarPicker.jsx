import { memo } from 'react'
import { AVATAR_ICONS, getIcon } from '../utils/iconMap.js'

function AvatarPicker({ value, onChange }) {
  return (
    <div className="avatar-grid" role="radiogroup" aria-label="Avatar icon">
      {AVATAR_ICONS.map((n) => {
        const Icon = getIcon(n)
        return (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={n} data-tap
            className={'avatar-opt' + (value === n ? ' is-on' : '')} onClick={() => onChange(n)}>
            <Icon size={22} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
export default memo(AvatarPicker)
