import { useMemo } from 'react'
import { useData, useDerived } from '../store/AppStore.jsx'
import useToday from './useToday.js'
import { computeStreaks, hydrationScore, levelInfo, xpFromIndex } from '../utils/stats.js'

const EMPTY = []

export default function useStats() {
  const data = useData()
  const { days, goalFor } = useDerived()
  const today = useToday()
  const bonus = data.game.bonusXp
  return useMemo(() => {
    const day = days.get(today)
    const total = day ? day.total : 0
    const goal = goalFor(today)
    const xp = xpFromIndex(days, goalFor, bonus)
    return {
      today, day, entries: day ? day.entries : EMPTY, total, goal,
      pct: goal ? total / goal : 0, remaining: Math.max(0, goal - total),
      score: hydrationScore(day, goal), streak: computeStreaks(days, goalFor, today),
      xp, level: levelInfo(xp),
    }
  }, [days, goalFor, today, bonus])
}
