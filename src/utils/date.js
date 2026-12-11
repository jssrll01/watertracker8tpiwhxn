const pad = (n) => String(n).padStart(2, '0')
export const keyOf = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d)
export const dateKey = (v) => { const d = v instanceof Date ? v : new Date(v); return keyOf(d.getFullYear(), d.getMonth(), d.getDate()) }
export const todayKey = () => dateKey(new Date())
export const parseKey = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]) }
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d) }
export const diffDays = (a, b) => Math.round((parseKey(a) - parseKey(b)) / 86400000)
export const startOfWeek = (k, ws = 0) => addDays(k, -((parseKey(k).getDay() - ws + 7) % 7))
export const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate()
export const rangeKeys = (start, n) => Array.from({ length: n }, (_, i) => addDays(start, i))
export const minutesOf = (hhmm) => { const p = String(hhmm).split(':').map(Number); return p[0] * 60 + (p[1] || 0) }
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatTime(ts, fmt = '12') {
  const d = new Date(ts)
  const h = d.getHours()
  const m = pad(d.getMinutes())
  if (fmt === '24') return pad(h) + ':' + m
  return ((h % 12) || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM')
}
export function formatHM(hhmm, fmt = '12') {
  const p = String(hhmm).split(':').map(Number)
  const d = new Date(2000, 0, 1, p[0] || 0, p[1] || 0)
  return formatTime(d.getTime(), fmt)
}
export const formatDay = (k, opts) => parseKey(k).toLocaleDateString(undefined, opts || { weekday: 'short', month: 'short', day: 'numeric' })
export function relativeDay(k) {
  const t = todayKey()
  if (k === t) return 'Today'
  if (k === addDays(t, -1)) return 'Yesterday'
  return formatDay(k)
}
