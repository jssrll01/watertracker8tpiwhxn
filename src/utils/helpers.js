export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
export const sum = (arr) => arr.reduce((x, y) => x + y, 0)
export function debounce(fn, ms) {
  let t
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) }
  d.cancel = () => clearTimeout(t)
  return d
}
