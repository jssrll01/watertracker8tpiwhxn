import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Modal, Select, TextField, TimeField, useToast } from './ui/index.js'
import { useActions, useData } from '../store/AppStore.jsx'
import { DRINK_OPTIONS } from '../utils/drinks.js'
import { dateKey, parseKey, todayKey } from '../utils/date.js'
import { formatVolume, parseVolume, unitShort } from '../utils/units.js'

const pad = (n) => String(n).padStart(2, '0')
const hm = (ts) => { const d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()) }

export default function EntryEditor({ open, onClose, entry, dayKey }) {
  const { settings } = useData()
  const a = useActions()
  const toast = useToast()
  const { unit, timeFormat } = settings
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('water')
  const [time, setTime] = useState('12:00')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!open) return
    setErr('')
    if (entry) { setAmount(formatVolume(entry.ml, unit, false)); setType(entry.type); setTime(hm(entry.ts)); setNote(entry.note || '') }
    else { setAmount(''); setType('water'); setTime(hm(Date.now())); setNote('') }
  }, [open, entry, unit])

  const save = () => {
    const ml = parseVolume(amount, unit)
    if (!ml || ml < 10 || ml > 5000) { setErr('Enter an amount between 10 ml and 5000 ml.'); return }
    const base = parseKey(entry ? dateKey(entry.ts) : (dayKey || todayKey()))
    const p = time.split(':').map(Number)
    base.setHours(p[0], p[1], 0, 0)
    const ts = base.getTime()
    if (ts > Date.now() + 60000) { setErr('The time cannot be in the future.'); return }
    if (entry) { a.updateEntry(entry.id, { ml, type, note, ts }); toast.success('Entry updated') }
    else { a.addEntry({ ml, type, note, ts }); toast.success('Added ' + formatVolume(ml, unit)) }
    onClose()
  }
  const remove = () => {
    const e = a.deleteEntry(entry.id)
    onClose()
    if (e) toast.info('Entry deleted', { action: { label: 'Undo', onClick: () => a.restoreEntry(e) } })
  }

  return (
    <Modal open={open} onClose={onClose} title={entry ? 'Edit entry' : 'Add a drink'}
      footer={<>
        {entry ? <Button variant="danger" icon={Trash2} onClick={remove}>Delete</Button> : null}
        <Button variant="primary" onClick={save}>Save</Button>
      </>}>
      <div className="stack">
        <TextField label="Amount" type="number" inputMode="decimal" min="0" value={amount} suffix={unitShort(unit)}
          onChange={(e) => { setAmount(e.target.value); setErr('') }} error={err} placeholder="0" />
        <Select label="Drink" value={type} onChange={setType} options={DRINK_OPTIONS} />
        <TimeField label="Time" value={time} onChange={setTime} format={timeFormat} />
        <TextField label="Note (optional)" value={note} maxLength={200} placeholder="Add a note" onChange={(e) => setNote(e.target.value)} />
      </div>
    </Modal>
  )
}
