import { memo } from 'react'

const W = 320
const PAD_T = 12
const PAD_B = 22

function BarChart({ data, height = 170, selected, onSelect, ariaLabel }) {
  const H = height
  const ch = H - PAD_T - PAD_B
  const max = Math.max(1, ...data.map((d) => Math.max(d.value, d.goal || 0))) * 1.08
  const slot = W / data.length
  const bw = Math.min(30, slot * 0.6)
  const yOf = (v) => PAD_T + ch - (v / max) * ch
  const hasGoal = data.every((d) => d.goal)
  let goalPath = ''
  if (hasGoal) {
    goalPath = 'M0 ' + yOf(data[0].goal).toFixed(1) + ' H' + slot.toFixed(1)
    for (let i = 1; i < data.length; i++) {
      goalPath += ' V' + yOf(data[i].goal).toFixed(1) + ' H' + ((i + 1) * slot).toFixed(1)
    }
  }
  return (
    <svg viewBox={'0 0 ' + W + ' ' + H} className="chart" role="group" aria-label={ariaLabel}>
      <line x1="0" x2={W} y1={PAD_T + ch} y2={PAD_T + ch} className="chart-axis" />
      {hasGoal ? <path d={goalPath} className="chart-goal" /> : null}
      {data.map((d, i) => {
        const x = i * slot + (slot - bw) / 2
        const h = d.future ? 0 : Math.max(d.value > 0 ? 2 : 0, (d.value / max) * ch)
        const hit = !!d.goal && d.value >= d.goal
        return (
          <g key={i} className={'chart-col' + (selected === i ? ' is-sel' : '')} role="button" tabIndex={0} data-tap
            aria-label={d.full} aria-pressed={selected === i}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i) } }}>
            <rect x={i * slot} y={0} width={slot} height={H} className="chart-hit" />
            {h > 0 ? <rect x={x} y={PAD_T + ch - h} width={bw} height={h} rx={Math.min(5, bw / 2)}
              className={'chart-bar' + (hit ? ' is-hit' : '')} style={{ animationDelay: i * 18 + 'ms' }} /> : null}
            {d.showLabel !== false ? <text x={i * slot + slot / 2} y={H - 6} textAnchor="middle" className="chart-lbl">{d.label}</text> : null}
          </g>
        )
      })}
    </svg>
  )
}
export default memo(BarChart)
