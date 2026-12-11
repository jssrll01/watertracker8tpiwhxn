import { memo, useId } from 'react'

const BODY = 'M58 22H102V52C102 70 140 74 140 110V210Q140 238 112 238H48Q20 238 20 210V110C20 74 58 70 58 52Z'
export const WAVE = 'M0 6Q20 -2 40 6T80 6T120 6T160 6T200 6T240 6T280 6T320 6V260H0Z'

function WaterBottle({ pct }) {
  const id = useId().replace(/:/g, '')
  const p = Math.min(1, Math.max(0, pct))
  return (
    <svg viewBox="0 0 160 250" className="bottle" role="img" aria-label={Math.round(p * 100) + ' percent of your daily goal'}>
      <defs><clipPath id={id}><path d={BODY} /></clipPath></defs>
      <path d={BODY} className="bottle-body" />
      <g clipPath={'url(#' + id + ')'}>
        <g className="water-level" style={{ transform: 'translateY(' + (70 + (1 - p) * 172) + 'px)' }}>
          <path d={WAVE} className="wave wave-b" />
          <path d={WAVE} className="wave wave-a" />
        </g>
      </g>
      <path d={BODY} className="bottle-outline" />
      <rect x="54" y="6" width="52" height="16" rx="5" className="bottle-cap" />
    </svg>
  )
}
export default memo(WaterBottle)
