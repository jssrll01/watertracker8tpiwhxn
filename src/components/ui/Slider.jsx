import { useCallback, useRef } from 'react'

export default function Slider({ value, onChange, min = 0, max = 100, step = 1, label, format }) {
  const rail = useRef(null)
  const dragging = useRef(false)
  const p = max > min ? (value - min) / (max - min) : 0

  const clamp = useCallback((v) => Math.min(max, Math.max(min, +v.toFixed(6))), [min, max])
  const setFromX = useCallback((x) => {
    if (!rail.current) return
    const r = rail.current.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (x - r.left) / r.width))
    const v = clamp(Math.round((min + ratio * (max - min) - min) / step) * step + min)
    if (v !== value) onChange(v)
  }, [min, max, step, value, onChange, clamp])

  const onKeyDown = (e) => {
    const big = step * 10
    let v = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = value + step
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = value - step
    else if (e.key === 'PageUp') v = value + big
    else if (e.key === 'PageDown') v = value - big
    else if (e.key === 'Home') v = min
    else if (e.key === 'End') v = max
    if (v !== null) { e.preventDefault(); onChange(clamp(v)) }
  }

  return (
    <div className="stack-sm">
      {label || format ? (
        <div className="slider-head">
          <span className="field-label">{label}</span>
          <span className="slider-value">{format ? format(value) : value}</span>
        </div>
      ) : null}
      <div className="slider" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max}
        aria-valuenow={value} aria-valuetext={format ? String(format(value)) : undefined} onKeyDown={onKeyDown}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; setFromX(e.clientX) }}
        onPointerMove={(e) => { if (dragging.current) setFromX(e.clientX) }}
        onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }}>
        <div ref={rail} className="slider-rail" style={{ '--p': p }}>
          <div className="slider-fill" />
          <div className="slider-thumb" />
        </div>
      </div>
    </div>
  )
}
