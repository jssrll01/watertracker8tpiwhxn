import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'

export default function Select({ value, onChange, options, label, placeholder = 'Select', ariaLabel, disabled = false, className = '' }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)
  const btn = useRef(null)
  const list = useRef(null)
  const id = useId()
  const selIndex = options.findIndex((o) => o.value === value)
  const current = options[selIndex]
  const CurIcon = current && current.icon

  const openList = useCallback(() => {
    if (disabled || !btn.current) return
    const r = btn.current.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    const above = r.top
    const up = below < 260 && above > below
    const maxHeight = Math.max(120, Math.min(280, (up ? above : below) - 16))
    setPos(up
      ? { left: r.left, width: r.width, maxHeight, bottom: window.innerHeight - r.top + 6, transformOrigin: 'bottom' }
      : { left: r.left, width: r.width, maxHeight, top: r.bottom + 6, transformOrigin: 'top' })
    setActive(selIndex >= 0 ? selIndex : 0)
    setOpen(true)
  }, [disabled, selIndex])

  const close = useCallback((refocus) => {
    setOpen(false)
    if (refocus && btn.current) btn.current.focus()
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const down = (e) => {
      if ((btn.current && btn.current.contains(e.target)) || (list.current && list.current.contains(e.target))) return
      setOpen(false)
    }
    const away = (e) => { if (!(list.current && list.current.contains(e.target))) setOpen(false) }
    document.addEventListener('pointerdown', down)
    window.addEventListener('resize', away)
    window.addEventListener('scroll', away, true)
    return () => {
      document.removeEventListener('pointerdown', down)
      window.removeEventListener('resize', away)
      window.removeEventListener('scroll', away, true)
    }
  }, [open])

  useEffect(() => {
    if (open && list.current && list.current.children[active]) list.current.children[active].scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const choose = (i) => {
    const o = options[i]
    if (o) onChange(o.value)
    close(true)
  }

  const onKeyDown = (e) => {
    const k = e.key
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); openList() }
      return
    }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true) }
    else if (k === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)) }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
    else if (k === 'Home') { e.preventDefault(); setActive(0) }
    else if (k === 'End') { e.preventDefault(); setActive(options.length - 1) }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active) }
    else if (k === 'Tab') setOpen(false)
  }

  return (
    <div className={'field ' + className}>
      {label ? <span className="field-label">{label}</span> : null}
      <button ref={btn} type="button" className="input select-trigger" role="combobox" aria-haspopup="listbox"
        aria-expanded={open} aria-controls={id + '-list'} aria-label={ariaLabel || label}
        aria-activedescendant={open ? id + '-' + active : undefined} disabled={disabled}
        onClick={() => (open ? close(false) : openList())} onKeyDown={onKeyDown} data-tap>
        {CurIcon ? <CurIcon size={18} aria-hidden="true" /> : null}
        <span className={'select-value' + (current ? '' : ' is-placeholder')}>{current ? current.label : placeholder}</span>
        <ChevronDown size={18} className="select-chev" aria-hidden="true" />
      </button>
      {open && pos ? createPortal(
        <div ref={list} id={id + '-list'} role="listbox" className="pop" style={pos}>
          {options.map((o, i) => {
            const Icon = o.icon
            return (
              <div key={String(o.value)} id={id + '-' + i} role="option" aria-selected={o.value === value}
                className={'opt' + (i === active ? ' is-active' : '')} data-tap
                onPointerEnter={() => setActive(i)} onClick={() => choose(i)}>
                {Icon ? <Icon size={18} aria-hidden="true" /> : null}
                <span className="opt-label">{o.label}</span>
                {o.value === value ? <Check size={16} aria-hidden="true" /> : null}
              </div>
            )
          })}
        </div>, document.body) : null}
    </div>
  )
}
