import { DatabaseBackup, X } from 'lucide-react'
import { Button } from './ui/index.js'
import { useActions, useData } from '../store/AppStore.jsx'
import { navigate } from '../utils/router.js'

const DAY = 86400000

export default function BackupCard() {
  const { meta, entries } = useData()
  const a = useActions()
  const now = Date.now()
  const last = Math.max(meta.lastBackup || 0, meta.createdAt || 0)
  if (!entries.length || now - last < 14 * DAY || now < (meta.backupSnoozedUntil || 0)) return null
  return (
    <div className="card note">
      <span className="note-ico"><DatabaseBackup size={20} aria-hidden="true" /></span>
      <div className="grow">
        <div className="t-h3">Time for a backup</div>
        <div className="t-small t-muted">Your data lives only on this device. Export a copy to keep it safe.</div>
        <div className="row" style={{ marginTop: 'var(--s-3)' }}>
          <Button size="sm" variant="primary" onClick={() => navigate('/settings')}>Back up now</Button>
        </div>
      </div>
      <Button size="sm" variant="ghost" iconOnly icon={X} aria-label="Remind me later" onClick={() => a.setMeta({ backupSnoozedUntil: now + 7 * DAY })} />
    </div>
  )
}
