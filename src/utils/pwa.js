let deferred = null
const subs = new Set()
const emit = () => subs.forEach((f) => f())

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

export const canInstall = () => !!deferred

export function subscribeInstall(fn) {
  subs.add(fn)
  return () => subs.delete(fn)
}

export async function promptInstall() {
  if (!deferred) return 'unavailable'
  deferred.prompt()
  const choice = await deferred.userChoice
  deferred = null
  emit()
  return choice.outcome
}

export function applyUpdate(reg) {
  if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' })
}

export function initPWA() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit() })
  window.addEventListener('appinstalled', () => { deferred = null; emit() })
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  const hadController = !!navigator.serviceWorker.controller
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return
    reloading = true
    window.location.reload()
  })
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const w = reg.installing
        if (!w) return
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            window.dispatchEvent(new CustomEvent('wt:update', { detail: reg }))
          }
        })
      })
    }).catch(() => {})
  })
}
