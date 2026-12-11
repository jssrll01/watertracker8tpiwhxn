import { memo, useMemo } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from './ui/index.js'
import { getDrink } from '../utils/drinks.js'
import { formatTime } from '../utils/date.js'
import { formatVolume } from '../utils/units.js'

const Row = memo(function Row({ e, unit, timeFormat, onEdit, onDelete }) {
  const d = getDrink(e.type)
  const Icon = d.icon
  const sub = formatTime(e.ts, timeFormat) + (e.factor < 1 ? ' - counts ' + Math.round(e.factor * 100) + '%' : '') + (e.note ? ' - ' + e.note : '')
  return (
    <li className="entry-row">
      <button type="button" className="entry-main" data-tap onClick={() => onEdit(e)}
        aria-label={'Edit ' + formatVolume(e.ml, unit) + ' ' + d.label + ' at ' + formatTime(e.ts, timeFormat)}>
        <span className="entry-ico"><Icon size={20} aria-hidden="true" /></span>
        <span className="entry-txt">
          <span className="entry-title">{formatVolume(e.ml, unit)} <small>{d.label}</small></span>
          <span className="entry-sub">{sub}</span>
        </span>
      </button>
      <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label="Delete entry" onClick={() => onDelete(e)} />
    </li>
  )
})

function EntryList({ entries, unit, timeFormat, onEdit, onDelete, newestFirst = true }) {
  const list = useMemo(() => (newestFirst ? entries.slice().reverse() : entries), [entries, newestFirst])
  return (
    <ul className="entry-list">
      {list.map((e) => <Row key={e.id} e={e} unit={unit} timeFormat={timeFormat} onEdit={onEdit} onDelete={onDelete} />)}
    </ul>
  )
}
export default memo(EntryList)
