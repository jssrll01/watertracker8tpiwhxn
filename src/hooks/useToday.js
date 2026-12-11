import { useEffect, useState } from 'react'
import { todayKey } from '../utils/date.js'

export default function useToday() {
  const [k, setK] = useState(todayKey)
  useEffect(() => {
    const check = () => setK(todayKey())
    const iv = setInterval(check, 30000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', check) }
  }, [])
  return k
}
