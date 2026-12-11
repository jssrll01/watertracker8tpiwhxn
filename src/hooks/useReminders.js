import { useEffect, useRef } from 'react'
import { useActions, useData, useDerived } from '../store/AppStore.jsx'
import { useToast } from '../components/ui/index.js'
import useToday from './useToday.js'
import { minutesOf } from '../utils/date.js'
import { formatVolume } from '../utils/units.js'
import { feedback } from '../utils/interactions.js'
import { showNotification } from '../utils/notify.js'

const inRange = (now, s, e) => (s === e ? false : s < e ? now >= s && now < e : now >= s || now < e)

export default function useReminders() {
  const { reminders, settings } = useData()
  const { days, goalFor } = useDerived()
  const a = useActions()
  const toast = useToast()
  const today = useToday()
  const live = useRef(null)
  const lastFired = useRef(0)
  const floor = useRef(Date.now())

  live.current = { r: reminders, unit: settings.unit, days, goalFor, today, a, toast }

  useEffect(() => { floor.current = Date.now() }, [reminders.enabled, reminders.interval])

  useEffect(() => {
    const tick = () => {
      const c = live.current
      const r = c.r
      if (!r.enabled) return
      const now = Date.now()
      if (now < (r.snoozeUntil || 0)) return
      const d = new Date(now)
      const mins = d.getHours() * 60 + d.getMinutes()
      const s = minutesOf(r.start)
      const e = minutesOf(r.end)
      if (s !== e && !inRange(mins, s, e)) return
      if (r.quiet && inRange(mins, minutesOf(r.quietStart), minutesOf(r.quietEnd))) return
      const day = c.days.get(c.today)
      const total = day ? day.total : 0
      const goal = c.goalFor(c.today)
      if (goal && total >= goal) return
      const lastEntry = day && day.entries.length ? day.entries[day.entries.length - 1].ts : 0
      const ref = Math.max(lastFired.current, lastEntry, floor.current)
      const gap = Math.max(5, Number(r.interval) || 60) * 60000
      if (now - ref < gap) return
      lastFired.current = now
      const msg = total > 0 ? formatVolume(Math.max(0, goal - total), c.unit) + ' left to reach your goal.' : 'You have not logged any water yet today.'
      feedback('success')
      c.toast.info('Time for some water. ' + msg, {
        duration: 7000,
        action: { label: 'Snooze', onClick: () => c.a.setReminders({ snoozeUntil: Date.now() + 15 * 60000 }) },
      })
      showNotification('Time to hydrate', msg)
    }
    const iv = setInterval(tick, 20000)
    const vis = () => { if (document.visibilityState === 'visible') tick() }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', vis) }
  }, [])
}
