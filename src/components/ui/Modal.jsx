import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import Button from './Button.jsx'

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

export default function Modal({ open, onClose, title, children, footer, dismissible = true }) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const panel = useRef(null)
  const id = useId()

  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return undefined }
    if (!mounted) return undefined
    setClosing(true)
    const reduced = document.documentElement.dataset.motion === 'reduced'
    const t = setTimeout(() => { setMounted(false); setClosing(false) }, reduced ? 0 : 210)
    return () => clearTimeout(t)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mounted) return undefined
    const prev = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const raf = requestAnimationFrame(() => { if (panel.current) panel.current.focus() })
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = prevOverflow
      if (prev && prev.focus) prev.focus()
    }
  }, [mounted])

  if (!mounted) return null

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && dismissible) { e.stopPropagation(); if (onClose) onClose(); return }
    if (e.key !== 'Tab' || !panel.current) return
    const f = panel.current.querySelectorAll(FOCUSABLE)
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  return createPortal(
    <div className={'modal-root' + (closing ? ' is-closing' : '')} onKeyDown={onKeyDown}>
      <div className="modal-backdrop" onClick={dismissible ? onClose : undefined} />
      <div ref={panel} className="modal-panel" role="dialog" aria-modal="true" aria-labelledby={title ? id : undefined} tabIndex={-1}>
        <div className="modal-grab" aria-hidden="true" />
        <div className="modal-head">
          <h2 id={id} className="t-h2">{title}</h2>
          {dismissible ? <Button variant="ghost" size="sm" iconOnly icon={X} aria-label="Close" onClick={onClose} /> : null}
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>, document.body)
}
