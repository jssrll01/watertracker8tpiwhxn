import { AlertCircle, Check, WifiOff } from 'lucide-react'
import useOnline from '../hooks/useOnline.js'
import useSaveStatus from '../hooks/useSaveStatus.js'
import { useAppStatus } from '../store/AppStore.jsx'

export default function StatusPill() {
  const online = useOnline()
  const save = useSaveStatus()
  const { storageAvailable } = useAppStatus()
  let icon = <Check size={14} aria-hidden="true" />
  let text = 'Saved'
  let cls = ''
  if (!online) { icon = <WifiOff size={14} aria-hidden="true" />; text = 'Offline'; cls = ' is-muted' }
  else if (save === 'error' || save === 'memory' || !storageAvailable) { icon = <AlertCircle size={14} aria-hidden="true" />; text = 'Not saved'; cls = ' is-bad' }
  else if (save === 'saving') { icon = <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} aria-hidden="true" />; text = 'Saving'; cls = ' is-muted' }
  return <span className={'pill' + cls} role="status">{icon}{text}</span>
}
