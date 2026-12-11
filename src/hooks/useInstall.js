import { useSyncExternalStore } from 'react'
import { canInstall, isStandalone, promptInstall, subscribeInstall } from '../utils/pwa.js'

export default function useInstall() {
  const can = useSyncExternalStore(subscribeInstall, canInstall, () => false)
  return { canInstall: can, standalone: isStandalone(), install: promptInstall }
}
