import { useRef, useState } from 'react'
import { Download, FileText, Share2, Trash2, Upload } from 'lucide-react'
import { Button, Modal, TextField, useToast } from '../ui/index.js'
import SettingRow from '../SettingRow.jsx'
import { useActions, useData } from '../../store/AppStore.jsx'
import useStats from '../../hooks/useStats.js'
import { downloadFile, exportCSV, exportJSON, parseImport } from '../../utils/storage.js'
import { todayKey } from '../../utils/date.js'
import { formatVolume } from '../../utils/units.js'
import { navigate } from '../../utils/router.js'

export default function DataSection() {
  const data = useData()
  const a = useActions()
  const toast = useToast()
  const s = useStats()
  const { unit } = data.settings
  const fileRef = useRef(null)
  const [pending, setPending] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const last = data.meta.lastBackup
    ? new Date(data.meta.lastBackup).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'never'

  const exportJson = () => {
    downloadFile('water-tracker-backup-' + todayKey() + '.json', exportJSON(data), 'application/json')
    a.setMeta({ lastBackup: Date.now() })
    toast.success('Backup exported')
  }
  const exportCsv = () => {
    downloadFile('water-tracker-' + todayKey() + '.csv', exportCSV(data), 'text/csv')
    a.setMeta({ lastBackup: Date.now() })
    toast.success('CSV exported')
  }

  const pickFile = () => { if (fileRef.current) fileRef.current.click() }
  const onFile = async (e) => {
    const input = e.target
    const f = input.files && input.files[0]
    input.value = ''
    if (!f) return
    if (f.size > 8 * 1024 * 1024) { toast.error('That file is too large to be a backup.'); return }
    try {
      const text = await f.text()
      setPending(parseImport(text))
      setConfirmOpen(true)
    } catch (err) {
      toast.error(err && err.message ? err.message : 'Could not read that file.')
    }
  }
  const confirmImport = () => {
    if (pending) {
      a.importData(pending)
      toast.success('Backup imported')
    }
    setConfirmOpen(false)
  }

  const closeReset = () => { setResetOpen(false); setConfirmText('') }
  const doReset = () => {
    a.resetAll()
    closeReset()
    toast.success('All data erased')
    navigate('/', { replace: true })
  }

  const share = async () => {
    const text = 'I drank ' + formatVolume(s.total, unit) + ' of my ' + formatVolume(s.goal, unit) + ' goal today ('
      + Math.round(s.pct * 100) + '%). Current streak: ' + s.streak.current + (s.streak.current === 1 ? ' day.' : ' days.')
    const url = window.location.origin
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My hydration today', text, url })
        return
      } catch (err) {
        if (err && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(text + ' ' + url)
      toast.success('Copied to clipboard')
    } catch (err) {
      toast.error('Sharing is not available on this device.')
    }
  }

  return (
    <>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
      <SettingRow label="Export backup" desc={'JSON file you can restore later. Last backup: ' + last}>
        <Button size="sm" icon={Download} onClick={exportJson}>JSON</Button>
      </SettingRow>
      <SettingRow label="Export spreadsheet" desc="CSV of every drink you logged">
        <Button size="sm" icon={FileText} onClick={exportCsv}>CSV</Button>
      </SettingRow>
      <SettingRow label="Import backup" desc="Restore from a JSON backup file">
        <Button size="sm" icon={Upload} onClick={pickFile}>Import</Button>
      </SettingRow>
      <SettingRow label="Share progress" desc="Send today's progress to a friend">
        <Button size="sm" icon={Share2} onClick={share}>Share</Button>
      </SettingRow>
      <SettingRow label="Reset all data" desc="Erase entries, goals and settings on this device">
        <Button size="sm" variant="danger" icon={Trash2} onClick={() => setResetOpen(true)}>Reset</Button>
      </SettingRow>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Replace your data?"
        footer={<>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={confirmImport}>Replace data</Button>
        </>}>
        <p>This backup contains {pending ? pending.entries.length : 0} entries. Importing replaces everything currently on this device.</p>
      </Modal>

      <Modal open={resetOpen} onClose={closeReset} title="Reset all data?"
        footer={<>
          <Button onClick={closeReset}>Cancel</Button>
          <Button variant="danger" disabled={confirmText.trim().toUpperCase() !== 'RESET'} onClick={doReset}>Erase everything</Button>
        </>}>
        <div className="stack">
          <p>This permanently erases all entries, goals and settings. Export a backup first if you might want them back.</p>
          <TextField label="Type RESET to confirm" value={confirmText} autoComplete="off" autoCapitalize="characters"
            onChange={(e) => setConfirmText(e.target.value)} />
        </div>
      </Modal>
    </>
  )
}
