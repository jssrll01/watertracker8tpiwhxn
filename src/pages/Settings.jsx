import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { Checkbox, Segmented, Select, TextField, Toggle } from '../components/ui/index.js'
import PageHeader from '../components/PageHeader.jsx'
import StatusPill from '../components/StatusPill.jsx'
import StorageNotice from '../components/StorageNotice.jsx'
import SettingRow from '../components/SettingRow.jsx'
import AvatarPicker from '../components/AvatarPicker.jsx'
import PresetsManager from '../components/settings/PresetsManager.jsx'
import DataSection from '../components/settings/DataSection.jsx'
import AppSection from '../components/settings/AppSection.jsx'
import { useActions, useData } from '../store/AppStore.jsx'
import { ACCENTS, FONT_SCALES, HOME_LAYOUTS, STAT_CARDS } from '../utils/constants.js'
import { UNITS } from '../utils/units.js'

const THEME_OPTS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]
const RADIUS_OPTS = [{ value: 'soft', label: 'Soft' }, { value: 'medium', label: 'Medium' }, { value: 'sharp', label: 'Sharp' }]
const DENSITY_OPTS = [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]
const WEEK_OPTS = [{ value: 0, label: 'Sunday' }, { value: 1, label: 'Monday' }]
const TIME_OPTS = [{ value: '12', label: '12-hour' }, { value: '24', label: '24-hour' }]
const LANG_OPTS = [{ value: 'en', label: 'English' }]

function Section({ title, desc, children }) {
  return (
    <section className="stack-sm">
      <div>
        <h2 className="t-h2">{title}</h2>
        {desc ? <p className="t-small t-muted">{desc}</p> : null}
      </div>
      <div className="card sect">{children}</div>
    </section>
  )
}

export default function Settings() {
  const { settings } = useData()
  const a = useActions()
  const set = (k) => (v) => a.setSettings({ [k]: v })
  const cards = settings.statCards
  const toggleCard = (id, on) => {
    set('statCards')(STAT_CARDS.filter((c) => (c.id === id ? on : cards.indexOf(c.id) >= 0)).map((c) => c.id))
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Personalize your tracker" right={<StatusPill />} />
      <div className="stack-lg">
        <StorageNotice />

        <Section title="Profile">
          <SettingRow label="Name" stack>
            <TextField aria-label="Name" value={settings.name} maxLength={24} placeholder="Your name"
              onChange={(e) => set('name')(e.target.value)} />
          </SettingRow>
          <SettingRow label="Avatar" stack>
            <AvatarPicker value={settings.avatar} onChange={set('avatar')} />
          </SettingRow>
        </Section>

        <Section title="Appearance">
          <SettingRow label="Accent color" desc="Used for buttons, charts and highlights" stack>
            <div className="swatch-grid" role="radiogroup" aria-label="Accent color">
              {ACCENTS.map((c) => {
                const on = String(settings.accent).toLowerCase() === c.value
                return (
                  <button key={c.value} type="button" role="radio" aria-checked={on} aria-label={c.label} data-tap
                    className={'swatch' + (on ? ' is-on' : '')} style={{ '--sw': c.value }} onClick={() => set('accent')(c.value)}>
                    {on ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : null}
                  </button>
                )
              })}
            </div>
          </SettingRow>
          <SettingRow label="Theme" stack>
            <Segmented ariaLabel="Theme" value={settings.theme} onChange={set('theme')} options={THEME_OPTS} />
          </SettingRow>
          <SettingRow label="Text size" stack>
            <Segmented ariaLabel="Text size" value={settings.fontScale} onChange={set('fontScale')} options={FONT_SCALES} />
          </SettingRow>
          <SettingRow label="Corner radius" stack>
            <Segmented ariaLabel="Corner radius" value={settings.radius} onChange={set('radius')} options={RADIUS_OPTS} />
          </SettingRow>
          <SettingRow label="Density" stack>
            <Segmented ariaLabel="Density" value={settings.density} onChange={set('density')} options={DENSITY_OPTS} />
          </SettingRow>
          <SettingRow label="Home layout" desc="How your progress is shown on Home" stack>
            <Segmented ariaLabel="Home layout" value={settings.homeLayout} onChange={set('homeLayout')} options={HOME_LAYOUTS} />
          </SettingRow>
          <SettingRow label="Stat cards" desc="Choose what shows on the Stats page" stack>
            <div className="stack-sm">
              {STAT_CARDS.map((c) => (
                <Checkbox key={c.id} checked={cards.indexOf(c.id) >= 0} onChange={(on) => toggleCard(c.id, on)}>{c.label}</Checkbox>
              ))}
            </div>
          </SettingRow>
        </Section>

        <Section title="Motion and feedback">
          <SettingRow label="Reduce motion" desc="Calmer, minimal animations">
            <Toggle label="Reduce motion" checked={settings.reducedMotion} onChange={set('reducedMotion')} />
          </SettingRow>
          <SettingRow label="Haptics" desc="Short vibration on taps (supported devices)">
            <Toggle label="Haptics" checked={settings.haptics} onChange={set('haptics')} />
          </SettingRow>
          <SettingRow label="Sound" desc="Soft click sound on taps">
            <Toggle label="Sound" checked={settings.sound} onChange={set('sound')} />
          </SettingRow>
        </Section>

        <Section title="Preferences">
          <SettingRow label="Units" stack>
            <Select ariaLabel="Units" value={settings.unit} onChange={set('unit')} options={UNITS} />
          </SettingRow>
          <SettingRow label="Week starts on" stack>
            <Segmented ariaLabel="Week starts on" value={settings.weekStart} onChange={set('weekStart')} options={WEEK_OPTS} />
          </SettingRow>
          <SettingRow label="Time format" stack>
            <Segmented ariaLabel="Time format" value={settings.timeFormat} onChange={set('timeFormat')} options={TIME_OPTS} />
          </SettingRow>
          <SettingRow label="Language" desc="More languages can be added later" stack>
            <Select ariaLabel="Language" value={settings.language} onChange={set('language')} options={LANG_OPTS} />
          </SettingRow>
        </Section>

        <Section title="Quick-add presets">
          <PresetsManager />
        </Section>

        <Section title="Data">
          <DataSection />
        </Section>

        <Section title="App">
          <AppSection />
        </Section>
      </div>
    </>
  )
}
