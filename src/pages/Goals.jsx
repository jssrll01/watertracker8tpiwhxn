import { useState } from 'react'
import { Bell, ChevronRight, Target, Trophy } from 'lucide-react'
import { Segmented } from '../components/ui/index.js'
import PageHeader from '../components/PageHeader.jsx'
import StatusPill from '../components/StatusPill.jsx'
import StorageNotice from '../components/StorageNotice.jsx'
import Link from '../components/Link.jsx'
import GoalTab from '../components/goals/GoalTab.jsx'
import RemindersTab from '../components/goals/RemindersTab.jsx'

const TABS = [{ value: 'goal', label: 'Goal', icon: Target }, { value: 'reminders', label: 'Reminders', icon: Bell }]

export default function Goals() {
  const [tab, setTab] = useState('goal')
  return (
    <>
      <PageHeader title="Goals" subtitle="Daily target and reminders" right={<StatusPill />} />
      <div className="stack-lg">
        <StorageNotice />
        <Segmented ariaLabel="Goals sections" value={tab} onChange={setTab} options={TABS} />
        <div key={tab} className="anim-fade-up">
          {tab === 'goal' ? <GoalTab /> : <RemindersTab />}
        </div>
        <Link to="/awards" className="card level-card">
          <span className="note-ico"><Trophy size={20} aria-hidden="true" /></span>
          <div className="grow">
            <div className="t-h3">Awards and challenges</div>
            <div className="t-small t-muted">Earn badges and XP for steady habits</div>
          </div>
          <ChevronRight size={20} className="t-faint" aria-hidden="true" />
        </Link>
      </div>
    </>
  )
}
