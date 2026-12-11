import { useEffect } from 'react'
import { useActions, useData, useDerived } from '../store/AppStore.jsx'
import { useToast } from '../components/ui/index.js'
import useToday from './useToday.js'
import { ACHIEVEMENTS, buildContext } from '../utils/achievements.js'
import { feedback } from '../utils/interactions.js'

export default function useAchievements() {
  const { game } = useData()
  const { days, goalFor } = useDerived()
  const a = useActions()
  const toast = useToast()
  const today = useToday()
  const unlocked = game.unlocked

  useEffect(() => {
    if (!days.size) return
    const c = buildContext(days, goalFor, today)
    const fresh = ACHIEVEMENTS.filter((b) => !unlocked[b.id] && b.value(c) >= b.target)
    if (!fresh.length) return
    const now = Date.now()
    const map = {}
    fresh.forEach((b) => { map[b.id] = now })
    a.unlock(map)
    feedback('success')
    toast.success(fresh.length === 1 ? 'Badge unlocked: ' + fresh[0].label : fresh.length + ' badges unlocked')
  }, [days, goalFor, today, unlocked, a, toast])
}
