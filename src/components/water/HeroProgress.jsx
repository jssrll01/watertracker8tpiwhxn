import { memo } from 'react'
import WaterBottle from './WaterBottle.jsx'
import ProgressRing from './ProgressRing.jsx'
import useCountUp from '../../hooks/useCountUp.js'
import { fmtUnitNumber, formatVolume, toUnit, unitShort } from '../../utils/units.js'

function HeroProgress({ total, goal, pct, remaining, unit, layout }) {
  const totalRef = useCountUp(toUnit(total, unit), { format: (n) => fmtUnitNumber(n, unit) })
  const pctRef = useCountUp(pct * 100, { format: (n) => Math.round(n) + '%' })
  const totalEl = <div className="hero-total"><span ref={totalRef} /><small>{unitShort(unit)}</small></div>
  const subEl = <div className="t-muted t-small">of {formatVolume(goal, unit)}</div>
  const chips = (
    <div className="hero-chips">
      <span className="chip"><b ref={pctRef} />&nbsp;complete</span>
      <span className="chip">{remaining > 0 ? formatVolume(remaining, unit) + ' left' : 'Goal reached'}</span>
    </div>
  )
  if (layout === 'ring') {
    return (
      <div className="hero hero-ring">
        <ProgressRing pct={pct}>{totalEl}{subEl}</ProgressRing>
        {chips}
      </div>
    )
  }
  if (layout === 'minimal') {
    return (
      <div className="hero hero-min">
        <span className="upper">Today</span>
        {totalEl}
        {subEl}
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(1, pct) * 100)}>
          <div className="bar-fill" style={{ '--p': Math.min(1, pct) }} />
        </div>
        {chips}
      </div>
    )
  }
  return (
    <div className="hero hero-bottle">
      <div className="hero-art"><WaterBottle pct={pct} /></div>
      <div className="hero-info">
        <span className="upper">Today</span>
        {totalEl}
        {subEl}
        {chips}
      </div>
    </div>
  )
}
export default memo(HeroProgress)
