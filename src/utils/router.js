import { useSyncExternalStore } from 'react'

const listeners = new Set()
const emit = () => listeners.forEach((f) => f())
window.addEventListener('popstate', emit)

export const getPath = () => window.location.pathname
export function navigate(to, opts) {
  const replace = !!(opts && opts.replace)
  if (to === getPath()) return
  window.history[replace ? 'replaceState' : 'pushState']({}, '', to)
  emit()
  window.scrollTo(0, 0)
}
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
export const usePath = () => useSyncExternalStore(subscribe, getPath, () => '/')
