import { memo } from 'react'
import { AlertTriangle, CheckCircle2, Droplets, WifiOff } from 'lucide-react'
import Button from './Button.jsx'

const ICONS = { empty: Droplets, error: AlertTriangle, offline: WifiOff, success: CheckCircle2 }

function StateView({ kind = 'empty', title, text, action }) {
  const Icon = ICONS[kind] || Droplets
  return (
    <div className={'state state-' + kind + ' anim-fade-up'} role={kind === 'error' ? 'alert' : 'status'}>
      <div className="state-icon"><Icon size={32} aria-hidden="true" /></div>
      <h2 className="t-h2">{title}</h2>
      {text ? <p>{text}</p> : null}
      {action ? <Button variant="primary" onClick={action.onClick}>{action.label}</Button> : null}
    </div>
  )
}
export default memo(StateView)
