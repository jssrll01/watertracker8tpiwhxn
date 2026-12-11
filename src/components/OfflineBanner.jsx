import { WifiOff } from 'lucide-react'
import useOnline from '../hooks/useOnline.js'

export default function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div className="offline-banner" role="status">
      <WifiOff size={18} aria-hidden="true" />
      <span>You are offline. Everything is saved on this device.</span>
    </div>
  )
}
