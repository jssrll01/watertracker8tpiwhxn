import { useEffect, useState } from 'react'
import { BellOff, BellRing, Info } from 'lucide-react'
import { Button, Select, TimeField, Toggle, useToast } from '../ui/index.js'
import SettingRow from '../SettingRow.jsx'
import { useActions, useData } from '../../store/AppStore.jsx'
import { formatTime } from '../../utils/date.js'
import { getPermission, requestPermission, showNotification } from '../../utils/notify.js'

const BASE = [30, 45, 60, 90, 120, 180]
const SNOOZE = [15, 30, 60]
const label = (m) => (m === 60 ? 'Every hour' : m > 60 && m % 60 === 0 ? 'Every ' + (m / 60) + ' hours' : 'Every ' + m + ' minutes')

const PERM = {
  granted: { icon: BellRing, title: 'Notifications allowed', text: 'Reminders can also appear as system notifications.' },
  default: { icon: BellOff, title: 'Notifications are off', text: 'Allow notifications to get reminders outside the app screen.' },
  denied: { icon: BellOff, title: 'Notifications are blocked', text: 'Open your browser site settings for this app, allow notifications, then come back here.' },
  unsupported: { icon: BellOff, title: 'Notifications are not supported', text: 'This browser cannot show notifications. In-app reminders still work.' },
}

export default function RemindersTab() {
  const { reminders: r, settings } = useData()
  const a = useActions()
  const toast = useToast()
  const fmt = settings.timeFormat
  const [perm, setPerm] = useState(getPermission)

  useEffect(() => {
    const sync = () => setPerm(getPermission())
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('focus', sync)
    return () => { document.removeEventListener('visibilitychange', sync); window.removeEventListener('focus', sync) }
  }, [])

  const cur = Number(r.interval) || 60
  const list = BASE.indexOf(cur) >= 0 ? BASE : BASE.concat([cur]).sort((x, y) => x - y)
  const options = list.map((m) => ({ value: m, label: label(m) }))
  const snoozed = (r.snoozeUntil || 0) > Date.now()
  const P = PERM[perm] || PERM.unsupported
  const PIcon = P.icon

  const toggle = async (on) => {
    a.setReminders({ enabled: on })
    if (on && perm === 'default') {
      const res = await requestPermission()
      setPerm(res)
      if (res === 'granted') toast.success('Notifications allowed')
      else if (res === 'denied') toast.info('Notifications are blocked. You will still get in-app reminders.')
    }
  }
  const allow = async () => {
    const res = await requestPermission()
    setPerm(res)
    if (res === 'granted') toast.success('Notifications allowed')
    else if (res === 'denied') toast.error('Permission was denied. Change it in your browser site settings.')
  }
  const test = async () => {
    const ok = await showNotification('Time to hydrate', 'This is how a reminder looks.')
    if (ok) toast.success('Test notification sent')
    else toast.error('Could not show a notification. Check your browser settings.')
  }
  const snooze = (m) => {
    a.setReminders({ snoozeUntil: Date.now() + m * 60000 })
    toast.success('Snoozed for ' + m + ' minutes')
  }

  return (
    <div className="stack-lg">
      <section className="card">
        <SettingRow label="Hydration reminders" desc="Gentle nudges while you are below your goal">
          <Toggle label="Hydration reminders" checked={r.enabled} onChange={toggle} />
        </SettingRow>
        <SettingRow label="Remind me" stack>
          <Select ariaLabel="Reminder interval" value={cur} onChange={(v) => a.setReminders({ interval: v })} options={options} />
        </SettingRow>
        <SettingRow label="Active hours" desc="Reminders only run between these times" stack>
          <div className="stack-sm">
            <TimeField label="From" value={r.start} format={fmt} onChange={(v) => a.setReminders({ start: v })} />
            <TimeField label="Until" value={r.end} format={fmt} onChange={(v) => a.setReminders({ end: v })} />
          </div>
        </SettingRow>
        <SettingRow label="Quiet hours" desc="Stay silent during these hours">
          <Toggle label="Quiet hours" checked={r.quiet} onChange={(v) => a.setReminders({ quiet: v })} />
        </SettingRow>
        {r.quiet ? (
          <div className="stack-sm" style={{ padding: 'var(--s-2) 0 var(--s-3)' }}>
            <TimeField label="Quiet from" value={r.quietStart} format={fmt} onChange={(v) => a.setReminders({ quietStart: v })} />
            <TimeField label="Quiet until" value={r.quietEnd} format={fmt} onChange={(v) => a.setReminders({ quietEnd: v })} />
          </div>
        ) : null}
      </section>

      <section className="card stack">
        <div className="perm">
          <span className="note-ico"><PIcon size={20} aria-hidden="true" /></span>
          <div className="grow">
            <div className="t-h3">{P.title}</div>
            <div className="t-small t-muted">{P.text}</div>
          </div>
        </div>
        {perm === 'default' ? <Button variant="primary" onClick={allow}>Allow notifications</Button> : null}
        {perm === 'granted' ? <Button onClick={test}>Send a test notification</Button> : null}
      </section>

      <section className="card stack">
        <div>
          <h2 className="t-h2">Snooze</h2>
          <p className="t-small t-muted">{snoozed ? 'Snoozed until ' + formatTime(r.snoozeUntil, fmt) + '.' : 'Pause reminders for a little while.'}</p>
        </div>
        <div className="snooze-row">
          {SNOOZE.map((m) => <Button key={m} className="grow" disabled={!r.enabled} onClick={() => snooze(m)}>{m} min</Button>)}
        </div>
        {snoozed ? <Button variant="ghost" onClick={() => a.setReminders({ snoozeUntil: 0 })}>Resume now</Button> : null}
      </section>

      <div className="card note">
        <span className="note-ico"><Info size={20} aria-hidden="true" /></span>
        <p className="t-small t-muted grow">
          Reminders run while the app is open or running in the background. A fully closed app cannot be woken without a push server, so keep it installed and open for best results. Reminders pause once you reach your goal.
        </p>
      </div>
    </div>
  )
}
