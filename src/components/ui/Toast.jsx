import { createContext, memo, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

const ToastCtx = createContext(null)
const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info }
let uid = 0

const ToastItem = memo(function ToastItem({ t, onClose }) {
  const Icon = ICONS[t.type] || Info
  return (
    <div className={'toast toast-' + t.type + (t.out ? ' is-out' : '')} role={t.type === 'error' ? 'alert' : 'status'}>
      <Icon size={20} className="toast-icon" aria-hidden="true" />
      <span className="toast-msg">{t.message}</span>
      {t.action ? (
        <button type="button" className="toast-action" data-tap
          onClick={() => { t.action.onClick(); onClose(t.id) }}>{t.action.label}</button>
      ) : null}
    </div>
  )
})

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    const tm = timers.current.get(id)
    if (tm) clearTimeout(tm)
    timers.current.delete(id)
    setItems((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t)))
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 190)
  }, [])

  const push = useCallback((message, opts = {}) => {
    const id = ++uid
    const { type = 'info', duration = 3200, action } = opts
    setItems((l) => [...l.slice(-2), { id, message, type, action }])
    if (duration > 0) timers.current.set(id, setTimeout(() => dismiss(id), duration))
    return id
  }, [dismiss])

  const api = useMemo(() => ({
    toast: push,
    success: (m, o) => push(m, { ...o, type: 'success' }),
    error: (m, o) => push(m, { ...o, type: 'error' }),
    info: (m, o) => push(m, { ...o, type: 'info' }),
    dismiss,
  }), [push, dismiss])

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="toast-region" aria-live="polite">
        {items.map((t) => <ToastItem key={t.id} t={t} onClose={dismiss} />)}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const c = useContext(ToastCtx)
  if (!c) throw new Error('useToast must be used inside ToastProvider')
  return c
}
