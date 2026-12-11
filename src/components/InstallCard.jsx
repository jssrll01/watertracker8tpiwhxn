import { Download, X } from 'lucide-react'
import { Button } from './ui/index.js'
import useInstall from '../hooks/useInstall.js'
import { useActions, useData } from '../store/AppStore.jsx'

export default function InstallCard() {
  const { canInstall, standalone, install } = useInstall()
  const { meta } = useData()
  const a = useActions()
  if (!canInstall || standalone || meta.installDismissed) return null
  return (
    <div className="card note">
      <span className="note-ico"><Download size={20} aria-hidden="true" /></span>
      <div className="grow">
        <div className="t-h3">Install the app</div>
        <div className="t-small t-muted">Add it to your home screen for quick access, even offline.</div>
        <div className="row" style={{ marginTop: 'var(--s-3)' }}>
          <Button size="sm" variant="primary" onClick={() => install()}>Install app</Button>
        </div>
      </div>
      <Button size="sm" variant="ghost" iconOnly icon={X} aria-label="Dismiss" onClick={() => a.setMeta({ installDismissed: true })} />
    </div>
  )
}
