import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Flame, Lightbulb, PenLine, RefreshCw, Sparkles, Trophy, Undo2, AlertTriangle } from 'lucide-react'
import { Button, Modal, Select, StateView, useToast } from '../components/ui/index.js'
import Link from '../components/Link.jsx'
import StatusPill from '../components/StatusPill.jsx'
import InstallCard from '../components/InstallCard.jsx'
import BackupCard from '../components/BackupCard.jsx'
import HeroProgress from '../components/water/HeroProgress.jsx'
import QuickAdd from '../components/QuickAdd.jsx'
import EntryList from '../components/EntryList.jsx'
import EntryEditor from '../components/EntryEditor.jsx'
import { useActions, useAppStatus, useData } from '../store/AppStore.jsx'
import useStats from '../hooks/useStats.js'
import { DRINK_OPTIONS } from '../utils/drinks.js'
import { getIcon } from '../utils/iconMap.js'
import { FACTS, TIPS, pickBy } from '../utils/content.js'
import { formatDay, parseKey } from '../utils/date.js'
import { formatVolume } from '../utils/units.js'
import { scoreLabel } from '../utils/stats.js'
import { feedback } from '../utils/interactions.js'

export default function Home() {
  const data = useData()
  const a = useActions()
  const s = useStats()
  const toast = useToast()
  const status = useAppStatus()
  const { settings } = data
  const { unit, timeFormat } = settings
  const [drink, setDrink] = useState('water')
  const [editor, setEditor] = useState(null)
  const [celebrate, setCelebrate] = useState(false)
  const [loadErrOpen, setLoadErrOpen] = useState(!!status.loadError)
  const pinned = useMemo(() => data.presets.filter((p) => p.pinned), [data.presets])

  const prev = useRef(s.pct)
  useEffect(() => {
    if (prev.current < 1 && s.pct >= 1 && data.meta.lastCelebration !== s.today) {
      setCelebrate(true)
      a.setMeta({ lastCelebration: s.today })
      feedback('success')
    }
    prev.current = s.pct
  }, [s.pct]) // eslint-disable-line react-hooks/exhaustive-deps

  const add = useCallback((ml) => {
    const e = a.addEntry({ ml, type: drink })
    toast.success('Added ' + formatVolume(ml, unit), { action: { label: 'Undo', onClick: () => a.deleteEntry(e.id) } })
  }, [a, drink, toast, unit])

  const undo = () => {
    const e = a.undoLast()
    if (e) toast.info('Removed last entry', { action: { label: 'Redo', onClick: () => a.restoreEntry(e) } })
    else toast.info('Nothing to undo today')
  }
  const del = useCallback((e) => {
    a.deleteEntry(e.id)
    toast.info('Entry deleted', { action: { label: 'Undo', onClick: () => a.restoreEntry(e) } })
  }, [a, toast])
  const edit = useCallback((e) => setEditor({ entry: e }), [])

  const hr = new Date().getHours()
  const greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'
  const Avatar = getIcon(settings.avatar)
  const dayNum = Math.floor(parseKey(s.today).getTime() / 86400000)
  const tip = pickBy(TIPS, dayNum + (data.meta.tipIndex || 0))
  const fact = pickBy(FACTS, dayNum + 3)

  return (
    <>
      <header className="page-head">
        <div className="grow">
          <span className="upper">{formatDay(s.today, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          <h1 className="t-title" style={{ marginTop: 4 }}>{greet}{settings.name ? ', ' + settings.name : ''}</h1>
          <div style={{ marginTop: 'var(--s-3)' }}><StatusPill /></div>
        </div>
        <Link to="/settings" className="avatar-btn" aria-label="Profile and settings"><Avatar size={22} aria-hidden="true" /></Link>
      </header>

      <div className="stack-lg stagger">
        {status.loadError && loadErrOpen ? (
          <div className="card note">
            <span className="note-ico is-bad"><AlertTriangle size={20} aria-hidden="true" /></span>
            <div className="grow">
              <div className="t-h3">Data problem</div>
              <div className="t-small t-muted">{status.loadError}</div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setLoadErrOpen(false)}>Dismiss</Button>
          </div>
        ) : null}
        <InstallCard />
        <BackupCard />

        <section className="card">
          <HeroProgress total={s.total} goal={s.goal} pct={s.pct} remaining={s.remaining} unit={unit} layout={settings.homeLayout} />
        </section>

        <section className="stack">
          <div className="row">
            <Select className="grow" ariaLabel="Drink type" value={drink} onChange={setDrink} options={DRINK_OPTIONS} />
            <Button icon={PenLine} onClick={() => setEditor({ entry: null })}>Custom</Button>
          </div>
          <QuickAdd presets={pinned} unit={unit} onAdd={add} />
        </section>

        <section className="card">
          <div className="row spread" style={{ marginBottom: 'var(--s-3)' }}>
            <h2 className="t-h2">Today's log</h2>
            <Button size="sm" variant="ghost" icon={Undo2} onClick={undo} disabled={!s.entries.length}>Undo</Button>
          </div>
          {s.entries.length ? (
            <EntryList entries={s.entries} unit={unit} timeFormat={timeFormat} onEdit={edit} onDelete={del} />
          ) : (
            <StateView kind="empty" title="No drinks logged yet" text="Tap a quick-add button to log your first drink of the day." />
          )}
        </section>

        <div className="grid-2">
          <div className="card stat-card">
            <span className="upper">Hydration score</span>
            <div className="stat-val num">{s.score}<small>/100</small></div>
            <div className="bar"><div className="bar-fill" style={{ '--p': s.score / 100 }} /></div>
            <span className="t-small t-muted">{scoreLabel(s.score)}</span>
          </div>
          <div className="card stat-card">
            <span className="upper">Streak</span>
            <div className="stat-val num"><Flame size={22} aria-hidden="true" className="stat-ico" />{s.streak.current}<small>days</small></div>
            <span className="t-small t-muted">Best: {s.streak.best} {s.streak.best === 1 ? 'day' : 'days'}</span>
          </div>
        </div>

        <Link to="/awards" className="card level-card">
          <span className="note-ico"><Trophy size={20} aria-hidden="true" /></span>
          <div className="grow">
            <div className="t-h3">Level {s.level.level}</div>
            <div className="bar" style={{ margin: '6px 0' }}><div className="bar-fill" style={{ '--p': Math.max(0, Math.min(1, s.level.progress)) }} /></div>
            <div className="t-small t-muted">{Math.max(0, s.level.next - s.level.xp)} XP to level {s.level.level + 1}</div>
          </div>
          <ChevronRight size={20} className="t-faint" aria-hidden="true" />
        </Link>

        <div className="card note">
          <span className="note-ico"><Lightbulb size={20} aria-hidden="true" /></span>
          <div className="grow" key={tip}>
            <div className="upper">Hydration tip</div>
            <p className="anim-fade" style={{ marginTop: 4 }}>{tip}</p>
          </div>
          <Button size="sm" variant="ghost" iconOnly icon={RefreshCw} aria-label="Show another tip"
            onClick={() => a.setMeta({ tipIndex: (data.meta.tipIndex || 0) + 1 })} />
        </div>

        <div className="card note">
          <span className="note-ico"><Sparkles size={20} aria-hidden="true" /></span>
          <div className="grow">
            <div className="upper">Health fact</div>
            <p style={{ marginTop: 4 }}>{fact}</p>
          </div>
        </div>
      </div>

      <EntryEditor open={!!editor} entry={editor ? editor.entry : null} onClose={() => setEditor(null)} />

      <Modal open={celebrate} onClose={() => setCelebrate(false)} title="Daily goal reached"
        footer={<Button variant="primary" onClick={() => setCelebrate(false)}>Keep it up</Button>}>
        <div className="center stack">
          <div className="burst" aria-hidden="true">
            <span className="burst-ring" /><span className="burst-ring b2" />
            <span className="burst-core"><Trophy size={36} /></span>
          </div>
          <p className="t-h2">You hit {formatVolume(s.goal, unit)} today</p>
          <p className="t-muted">{s.streak.current > 1 ? s.streak.current + ' days in a row. Great consistency.' : 'A great start to a new streak.'}</p>
        </div>
      </Modal>
    </>
  )
}
