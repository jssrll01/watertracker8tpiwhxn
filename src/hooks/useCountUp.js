import { useEffect, useRef } from 'react'

const defaultFormat = (n) => String(Math.round(n))

export default function useCountUp(value, { duration = 700, format = defaultFormat } = {}) {
  const ref = useRef(null)
  const prev = useRef(0)
  const fmt = useRef(format)
  fmt.current = format
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const from = prev.current
    const to = value
    if (document.documentElement.dataset.motion === 'reduced' || from === to) {
      el.textContent = fmt.current(to)
      prev.current = to
      return undefined
    }
    const t0 = performance.now()
    let raf = 0
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const v = from + (to - from) * (1 - Math.pow(1 - p, 3))
      el.textContent = fmt.current(v)
      prev.current = v
      if (p < 1) raf = requestAnimationFrame(step)
      else prev.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return ref
}
