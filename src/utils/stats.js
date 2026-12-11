import { addDays, dateKey, parseKey } from './date.js'

export function buildIndex(entries) {
  const days = new Map()
  for (const e of entries) {
    const k = dateKey(e.ts)
    let d = days.get(k)
    if (!d) { d = { key: k, entries: [], raw: 0, total: 0 }; days.set(k, d) }
    d.entries.push(e)
    d.raw += e.ml
    d.total += e.ml * (e.factor || 1)
  }
  days.forEach((d) => { d.total = Math.round(d.total) })
  return days
}

export function goalForDay(goals, key) {
  if (goals.useWeekday) {
    const g = goals.weekday[parseKey(key).getDay()]
    if (g) return g
  }
  return goals.daily
}

export const totalsFor = (days, keys) => keys.map((k) => (days.has(k) ? days.get(k).total : 0))

export function computeStreaks(days, goalFor, today) {
  const met = (k) => { const d = days.get(k); return !!d && d.total >= goalFor(k) }
  let cur = 0
  let k = met(today) ? today : addDays(today, -1)
  while (met(k)) { cur += 1; k = addDays(k, -1) }
  const keys = []
  days.forEach((_, key) => { if (met(key)) keys.push(key) })
  keys.sort()
  let best = 0
  let run = 0
  let prev = null
  for (const key of keys) {
    run = prev && addDays(prev, 1) === key ? run + 1 : 1
    if (run > best) best = run
    prev = key
  }
  return { current: cur, best: Math.max(best, cur) }
}

export function hydrationScore(day, goal) {
  if (!day || !goal) return 0
  const prog = Math.min(1, day.total / goal) * 70
  const slots = new Set()
  for (const e of day.entries) slots.add(Math.min(4, Math.max(0, Math.floor((new Date(e.ts).getHours() - 6) / 3))))
  return Math.round(prog + Math.min(1, slots.size / 4) * 30)
}
export function scoreLabel(s) {
  if (s >= 85) return 'Excellent'
  if (s >= 65) return 'Good'
  if (s >= 40) return 'Fair'
  return s > 0 ? 'Getting started' : 'No data yet'
}

export function xpFromIndex(days, goalFor, bonus = 0) {
  let xp = bonus
  days.forEach((d, k) => {
    xp += Math.floor(d.total / 250)
    if (d.total >= goalFor(k)) xp += 50
  })
  return xp
}
export function levelInfo(xp) {
  const level = 1 + Math.floor(Math.sqrt(xp / 60))
  const base = 60 * (level - 1) ** 2
  const next = 60 * level ** 2
  return { level, xp, base, next, progress: (xp - base) / (next - base) }
}
