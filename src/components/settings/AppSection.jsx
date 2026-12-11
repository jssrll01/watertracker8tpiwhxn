import { useMemo } from 'react'
import { Download } from 'lucide-react'
import { Button, useToast } from '../ui/index.js'
import SettingRow from '../SettingRow.jsx'
import useInstall from '../../hooks/useInstall.js'
import useSaveStatus from '../../hooks/useSaveStatus.js'
import useOnline from '../../hooks/useOnline.js'
import { useAppStatus, useData } from '../../store/AppStore.jsx'
import { APP_VERSION } from '../../utils/constants.js'

export default function AppSection() {
  const data = useData()
  const toast = useToast()
  const { canInstall, standalone, install } = useInstall()
  const { storageAvailable } = useAppStatus()
  const save = useSaveStatus()
  const online = useOnline()
  const kb = useMemo(() => Math.max(1, Math.round(JSON.stringify(data).length / 1024)), [data])

  const doInstall = async () => {
    const res = await install()
    if (res === 'accepted') toast.success('App installed')
    else if (res === 'unavailable') toast.info('Open your browser menu and choose Install app or Add to Home screen.')
  }
  const storage = !storageAvailable ? 'Unavailable. Data is kept in memory only.'
    : save === 'error' ? 'The last save failed. Export a backup.'
    : 'Saved on this device (about ' + kb + ' KB)'

  return (
    <>
      <SettingRow label="Install app" desc={standalone ? 'Running as an installed app.' : canInstall ? 'Add it to your home screen.' : 'Use your browser menu: Install app or Add to Home screen.'}>
        {standalone ? <span className="pill">Installed</span> : <Button size="sm" icon={Download} onClick={doInstall}>Install</Button>}
      </SettingRow>
      <SettingRow label="Version" desc={'Water Intake Tracker v' + APP_VERSION}>
        <span className={'pill' + (online ? '' : ' is-muted')}>{online ? 'Online' : 'Offline'}</span>
      </SettingRow>
      <SettingRow label="Storage" desc={storage}>
        <span className={'pill' + (storageAvailable && save !== 'error' ? '' : ' is-bad')}>{storageAvailable && save !== 'error' ? 'OK' : 'Check'}</span>
      </SettingRow>
      <SettingRow label="About" desc="Everything stays on this device. Goal estimates are general guidance, not medical advice." />
    </>
  )
}
