import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Lock } from 'lucide-react'
import { Button, Modal, useToast } from '../components/ui/index.js'
import PageHeader from '../components/PageHeader.jsx'
import StatusPill from '../components/StatusPill.jsx'
import StorageNotice from '../components/StorageNotice.jsx'
import { useActions, useData, useDerived } from '../store/AppStore.jsx'
import useStats from '../hooks/useStats.js'
import { ACHIEVEMENTS, buildContext } from '../utils/achievements.js'
import { getChallenges } from '../utils/challenges.js'
import { feedback } from '../utils/interactions.js'
import { navigate } from '../utils/router.js'

const fmtDate = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

function Challenge({ ch, claimed, onClaim }) {
  const Icon = ch.icon
  const done = ch.value >= ch.target
  const p = Math.min(1, ch.value / ch.target)
  return (
    <div className={'card chal' + (claimed ? ' is-done' : '')}>
      <div className="chal-top">
        <span className="note-ico"><Icon size={20} aria-hidden="true" /></span>
        <div className="grow">
          <div className="t-h3">{ch.title}</div>
          <div className="t-small t-muted">{ch.desc}</div>
        </div>
        <span className="chip">+{ch.xp} XP</span>
      </div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={ch.target} aria-valuenow={Math.min(ch.value, ch.target)}>
        <div className="bar-fill" style={{ '--p': p }} />
      </div>
      <div className="row spread">
        <span className="t-small t-muted">{Math.min(ch.value, ch.target)} / {ch.target}</span>
        {claimed
          ? <Button size="sm" icon={Check} disabled>Claimed</Button>
          : <Button size="sm" variant="primary" disabled={!done} onClick={() => onClaim(ch)}>Claim</Button>}
      </div>
    </div>
  )
}

export default function Awards() {
  const { game, settings } = useData()
  const { days, goalFor } = useDerived()
  const a = useActions()
  const toast = useToast()
  const s = useStats()
  const [open, setOpen] = useState(null)

  const ctx = useMemo(() => buildContext(days, goalFor, s.today), [days, goalFor, s.today])
  const chals = useMemo(() => getChallenges(days, goalFor, s.today, settings.weekStart), [days, goalFor, s.today, settings.weekStart])
  const daily = chals.filter((c) => c.period === 'daily')
  const weekly = chals.filter((c) => c.period === 'weekly')
  const earned = ACHIEVEMENTS.filter((b) => game.unlocked[b.id]).length
  const lv = s.level

  const claim = (ch) => {
    if (game.claimed[ch.id]) return
    a.claim(ch.id, ch.xp)
    feedback('success')
    toast.success('Claimed +' + ch.xp + ' XP')
  }

  const ob = open ? ACHIEVEMENTS.find((b) => b.id === open) : null
  const OIcon = ob ? ob.icon : null

  return (
    <>
      <PageHeader title="Awards" subtitle={earned + ' of ' + ACHIEVEMENTS.length + ' badges earned'}
        right={<><StatusPill /><Button variant="ghost" iconOnly icon={ArrowLeft} aria-label="Back to Home" onClick={() => navigate('/')} /></>} />
      <div className="stack-lg">
        <StorageNotice />
        <section className="card stack-sm">
          <div className="row spread">
            <span className="upper">Your level</span>
            <span className="t-small t-muted">{lv.xp} XP total</span>
          </div>
          <div className="level-big num">Level {lv.level}</div>
          <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.max(0, Math.min(1, lv.progress)) * 100)}>
            <div className="bar-fill" style={{ '--p': Math.max(0, Math.min(1, lv.progress)) }} />
          </div>
          <span className="t-small t-muted">{Math.max(0, lv.next - lv.xp)} XP to level {lv.level + 1}</span>
        </section>

        <section className="stack">
          <h2 className="t-h2">Daily challenges</h2>
          {daily.map((c) => <Challenge key={c.id} ch={c} claimed={!!game.claimed[c.id]} onClaim={claim} />)}
        </section>

        <section className="stack">
          <h2 className="t-h2">Weekly challenges</h2>
          {weekly.map((c) => <Challenge key={c.id} ch={c} claimed={!!game.claimed[c.id]} onClaim={claim} />)}
        </section>

        <section className="stack">
          <h2 className="t-h2">Badges</h2>
          <div className="badge-grid">
            {ACHIEVEMENTS.map((b) => {
              const Icon = b.icon
              const ts = game.unlocked[b.id]
              const v = Math.min(b.value(ctx), b.target)
              return (
                <button key={b.id} type="button" data-tap className={'badge' + (ts ? '' : ' is-locked')} onClick={() => setOpen(b.id)}
                  aria-label={b.label + (ts ? ', unlocked' : ', locked')}>
                  <span className="badge-ico">
                    <Icon size={24} aria-hidden="true" />
                    {ts ? null : <span className="badge-lock"><Lock size={11} aria-hidden="true" /></span>}
                  </span>
                  <span className="badge-name">{b.label}</span>
                  {ts ? <span className="badge-sub">{fmtDate(ts)}</span> : (
                    <>
                      <div className="bar"><div className="bar-fill" style={{ '--p': v / b.target }} /></div>
                      <span className="badge-sub">{v} / {b.target}</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      </div>

      <Modal open={!!ob} onClose={() => setOpen(null)} title={ob ? ob.label : ''}
        footer={<Button variant="primary" onClick={() => setOpen(null)}>Close</Button>}>
        {ob ? (
          <div className="center stack">
            <span className={'badge-ico badge-big' + (game.unlocked[ob.id] ? '' : ' is-locked')} style={{ margin: '0 auto' }}><OIcon size={36} aria-hidden="true" /></span>
            <p>{ob.desc}</p>
            <p className="t-small t-muted">{game.unlocked[ob.id] ? 'Unlocked on ' + fmtDate(game.unlocked[ob.id]) : 'Locked. Progress: ' + Math.min(ob.value(ctx), ob.target) + ' / ' + ob.target}</p>
          </div>
        ) : null}
      </Modal>
    </>
  )
}
