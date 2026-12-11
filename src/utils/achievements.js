import { Award, Crown, Droplet, Droplets, Flame, Gem, Medal, Mountain, Palette, Sprout, Star, Sunrise, Target, Trophy, Waves, Zap } from 'lucide-react'
import { computeStreaks } from './stats.js'

export function buildContext(days, goalFor, today) {
  let drinks = 0
  let total = 0
  let hits = 0
  let early = 0
  let big = 0
  const types = new Set()
  days.forEach((d, k) => {
    drinks += d.entries.length
    total += d.total
    const goal = goalFor(k)
    if (goal && d.total >= goal) hits += 1
    if (goal) big = Math.max(big, d.total / goal)
    let isEarly = false
    for (const e of d.entries) {
      types.add(e.type)
      if (new Date(e.ts).getHours() < 7) isEarly = true
    }
    if (isEarly) early += 1
  })
  return { drinks, liters: Math.floor(total / 1000), hits, early, types: types.size, big: Math.round(big * 100), streak: computeStreaks(days, goalFor, today).best }
}

export const ACHIEVEMENTS = [
  { id: 'first-drink', label: 'First sip', desc: 'Log your first drink.', icon: Droplet, target: 1, value: (c) => c.drinks },
  { id: 'drinks-50', label: 'Regular', desc: 'Log 50 drinks.', icon: Droplets, target: 50, value: (c) => c.drinks },
  { id: 'drinks-250', label: 'Wave maker', desc: 'Log 250 drinks.', icon: Waves, target: 250, value: (c) => c.drinks },
  { id: 'streak-3', label: 'On a roll', desc: 'Hit your goal 3 days in a row.', icon: Flame, target: 3, value: (c) => c.streak },
  { id: 'streak-7', label: 'Week warrior', desc: 'Hit your goal 7 days in a row.', icon: Medal, target: 7, value: (c) => c.streak },
  { id: 'streak-30', label: 'Monthly master', desc: 'Hit your goal 30 days in a row.', icon: Crown, target: 30, value: (c) => c.streak },
  { id: 'liters-10', label: 'Ten liters', desc: 'Drink 10 liters in total.', icon: Sprout, target: 10, value: (c) => c.liters },
  { id: 'liters-100', label: 'Hundred liters', desc: 'Drink 100 liters in total.', icon: Mountain, target: 100, value: (c) => c.liters },
  { id: 'liters-500', label: 'Ocean heart', desc: 'Drink 500 liters in total.', icon: Gem, target: 500, value: (c) => c.liters },
  { id: 'goal-1', label: 'Goal getter', desc: 'Reach your daily goal once.', icon: Target, target: 1, value: (c) => c.hits },
  { id: 'goal-10', label: 'Consistent', desc: 'Reach your daily goal 10 times.', icon: Star, target: 10, value: (c) => c.hits },
  { id: 'goal-50', label: 'Goal legend', desc: 'Reach your daily goal 50 times.', icon: Trophy, target: 50, value: (c) => c.hits },
  { id: 'early-bird', label: 'Early bird', desc: 'Drink before 7 AM on 5 different days.', icon: Sunrise, target: 5, value: (c) => c.early },
  { id: 'variety-3', label: 'Taste explorer', desc: 'Log 3 different drink types.', icon: Palette, target: 3, value: (c) => c.types },
  { id: 'variety-5', label: 'Connoisseur', desc: 'Log 5 different drink types.', icon: Award, target: 5, value: (c) => c.types },
  { id: 'big-day', label: 'Overachiever', desc: 'Reach 150 percent of your goal in one day.', icon: Zap, target: 150, value: (c) => c.big },
]
