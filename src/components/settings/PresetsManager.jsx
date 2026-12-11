import { useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Pin, PinOff, Plus, Trash2 } from 'lucide-react'
import { Button, Modal, TextField, Toggle, useToast } from '../ui/index.js'
import SettingRow from '../SettingRow.jsx'
import { useActions, useData } from '../../store/AppStore.jsx'
import { PRESET_ICONS, getIcon } from '../../utils/iconMap.js'
import { formatVolume, parseVolume, unitShort } from '../../utils/units.js'

const MAX = 20
const BLANK = { id: null, label: '', amount: '', icon: 'GlassWater', pinned: true, error: '' }

export default function PresetsManager() {
  const { presets, settings } = useData()
  const a = useActions()
  const toast = useToast()
  const unit = settings.unit
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(BLANK)
  const patch = (p) => setForm((f) => ({ ...f, ...p, error: '' }))

  const openAdd = () => {
    if (presets.length >= MAX) { toast.error('You can keep up to ' + MAX + ' presets.'); return }
    setForm(BLANK)
    setOpen(true)
  }
  const openEdit = (p) => {
    setForm({ id: p.id, label: p.label, amount: formatVolume(p.ml, unit, false), icon: p.icon, pinned: p.pinned, error: '' })
    setOpen(true)
  }
  const save = () => {
    const ml = parseVolume(form.amount, unit)
    if (!ml || ml < 10 || ml > 5000) {
      setForm((f) => ({ ...f, error: 'Enter an amount between 10 ml and 5000 ml.' }))
      return
    }
    const label = form.label.trim()
    if (form.id) {
      a.updatePreset(form.id, { label, ml, icon: form.icon, pinned: form.pinned })
      toast.success('Preset updated')
    } else {
      a.addPreset({ label, ml, icon: form.icon, pinned: form.pinned })
      toast.success('Preset added')
    }
    setOpen(false)
  }
  const remove = () => {
    const before = presets
    a.deletePreset(form.id)
    setOpen(false)
    toast.info('Preset deleted', { action: { label: 'Undo', onClick: () => a.setPresets(before) } })
  }

  return (
    <div className="stack">
      <p className="t-small t-muted">Pinned presets appear as quick-add buttons on Home, in this order.</p>
      {presets.length ? (
        <ul className="preset-list">
          {presets.map((p, i) => {
            const Icon = getIcon(p.icon)
            const name = p.label || formatVolume(p.ml, unit)
            return (
              <li className="preset-row" key={p.id}>
                <span className="entry-ico"><Icon size={20} aria-hidden="true" /></span>
                <div className="preset-txt">
                  <span className="t-h3">{p.label || 'Preset'}</span>
                  <span className="t-small t-muted">{formatVolume(p.ml, unit)}{p.pinned ? ' - favorite' : ''}</span>
                </div>
                <div className="preset-actions">
                  <Button variant="ghost" size="sm" iconOnly icon={p.pinned ? Pin : PinOff} aria-label={(p.pinned ? 'Unpin ' : 'Pin ') + name}
                    onClick={() => a.updatePreset(p.id, { pinned: !p.pinned })} />
                  <Button variant="ghost" size="sm" iconOnly icon={ArrowUp} aria-label={'Move ' + name + ' up'} disabled={i === 0}
                    onClick={() => a.movePreset(p.id, -1)} />
                  <Button variant="ghost" size="sm" iconOnly icon={ArrowDown} aria-label={'Move ' + name + ' down'} disabled={i === presets.length - 1}
                    onClick={() => a.movePreset(p.id, 1)} />
                  <Button variant="ghost" size="sm" iconOnly icon={Pencil} aria-label={'Edit ' + name} onClick={() => openEdit(p)} />
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="t-small t-muted">No presets yet. Add one to get started.</p>
      )}
      <Button icon={Plus} onClick={openAdd}>Add preset</Button>

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? 'Edit preset' : 'New preset'}
        footer={<>
          {form.id ? <Button variant="danger" icon={Trash2} onClick={remove}>Delete</Button> : null}
          <Button variant="primary" onClick={save}>Save</Button>
        </>}>
        <div className="stack">
          <TextField label="Name (optional)" value={form.label} maxLength={24} placeholder="For example: Mug"
            onChange={(e) => patch({ label: e.target.value })} />
          <TextField label="Amount" type="number" inputMode="decimal" value={form.amount} suffix={unitShort(unit)} placeholder="0"
            error={form.error} onChange={(e) => patch({ amount: e.target.value })} />
          <div className="stack-sm">
            <span className="field-label">Icon</span>
            <div className="icon-grid" role="radiogroup" aria-label="Preset icon">
              {PRESET_ICONS.map((n) => {
                const Icon = getIcon(n)
                return (
                  <button key={n} type="button" role="radio" aria-checked={form.icon === n} aria-label={n} data-tap
                    className={'avatar-opt' + (form.icon === n ? ' is-on' : '')} onClick={() => patch({ icon: n })}>
                    <Icon size={22} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
          <SettingRow label="Show in quick add" desc="Pin as a favorite on Home">
            <Toggle label="Show in quick add" checked={form.pinned} onChange={(v) => patch({ pinned: v })} />
          </SettingRow>
        </div>
      </Modal>
    </div>
  )
}
