import { Droplets, ListChecks, Palette, Sunrise, Target } from 'lucide-react'
import { rangeKeys, startOfWeek } from './date.js'

export function getChallenges(days, goalFor, today, weekStart) {
  const day = days.get(today)
  const entries = day ? day.entries : []
  const dGoal = day && day.total >= goalFor(today) ? 1 : 0
  const dMorning = entries.some((e) => new Date(e.ts).getHours() < 10) ? 1 : 0

  const ws = startOfWeek(today, weekStart)
  let wHits = 0
  let wDrinks = 0
  const wTypes = new Set()
  rangeKeys(ws, 7).filter((k) => k <= today).forEach((k) => {
    const d = days.get(k)
    if (!d) return
    wDrinks += d.entries.length
    if (d.total >= goalFor(k)) wHits += 1
    d.entries.forEach((e) => wTypes.add(e.type))
  })

  return [
    { id: 'daily-' + today + '-drinks6', period: 'daily', title: 'Log 6 drinks', desc: 'Spread your sips through the day.', xp: 30, icon: Droplets, value: entries.length, target: 6 },
    { id: 'daily-' + today + '-goal', period: 'daily', title: 'Reach your goal', desc: 'Hit your daily goal today.', xp: 40, icon: Target, value: dGoal, target: 1 },
    { id: 'daily-' + today + '-morning', period: 'daily', title: 'Morning start', desc: 'Log a drink before 10 AM.', xp: 20, icon: Sunrise, value: dMorning, target: 1 },
    { id: 'weekly-' + ws + '-goal5', period: 'weekly', title: 'Goal 5 days', desc: 'Hit your goal on 5 days this week.', xp: 150, icon: Target, value: wHits, target: 5 },
    { id: 'weekly-' + ws + '-drinks25', period: 'weekly', title: 'Log 25 drinks', desc: 'Keep a steady rhythm all week.', xp: 100, icon: ListChecks, value: wDrinks, target: 25 },
    { id: 'weekly-' + ws + '-variety3', period: 'weekly', title: 'Mix it up', desc: 'Log 3 different drink types this week.', xp: 80, icon: Palette, value: wTypes.size, target: 3 },
  ]
}
