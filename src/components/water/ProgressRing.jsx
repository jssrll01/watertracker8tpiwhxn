import { memo, useId } from 'react'
import { WAVE } from './WaterBottle.jsx'

const C = 2 * Math.PI * 90

function ProgressRing({ pct, children }) {
  const id = useId().replace(/:/g, '')
  const p = Math.min(1, Math.max(0, pct))
  return (
    <div className="ring" role="img" aria-label={Math.round(p * 100) + ' percent of your daily goal'}>
      <svg viewBox="0 0 200 200">
        <defs><clipPath id={id}><circle cx="100" cy="100" r="78" /></clipPath></defs>
        <circle cx="100" cy="100" r="90" className="ring-track" />
        <circle cx="100" cy="100" r="90" className="ring-arc" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 100 100)" />
        <g clipPath={'url(#' + id + ')'}>
          <g className="water-level ring-water" style={{ transform: 'translateY(' + (22 + (1 - p) * 160) + 'px)' }}>
            <path d={WAVE} className="wave wave-b" />
            <path d={WAVE} className="wave wave-a" />
          </g>
        </g>
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}
export default memo(ProgressRing)
