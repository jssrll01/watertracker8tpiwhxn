import { AlertTriangle } from 'lucide-react'
import { useAppStatus } from '../store/AppStore.jsx'

export default function StorageNotice() {
  const { storageAvailable } = useAppStatus()
  if (storageAvailable) return null
  return (
    <div className="card note" role="alert">
      <span className="note-ico is-bad"><AlertTriangle size={20} aria-hidden="true" /></span>
      <div className="grow">
        <div className="t-h3">Storage unavailable</div>
        <div className="t-small t-muted">Changes will be lost when you close the app. Export a backup from Settings.</div>
      </div>
    </div>
  )
}
