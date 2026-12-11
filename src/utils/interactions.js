let cfg = { haptics: true, sound: false }
let actx = null

export function setFeedbackConfig(s) { cfg = { haptics: !!s.haptics, sound: !!s.sound } }

function tick() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    actx = actx || new AC()
    if (actx.state === 'suspended') actx.resume()
    const o = actx.createOscillator()
    const g = actx.createGain()
    const t = actx.currentTime
    o.type = 'sine'
    o.frequency.value = 880
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
    o.connect(g)
    g.connect(actx.destination)
    o.start(t)
    o.stop(t + 0.07)
  } catch (e) { /* ignore */ }
}

export function feedback(kind = 'tap') {
  if (cfg.haptics && navigator.vibrate) {
    try { navigator.vibrate(kind === 'success' ? [18, 40, 18] : kind === 'error' ? [40, 30, 40] : 8) } catch (e) { /* ignore */ }
  }
  if (cfg.sound) tick()
}

export function installInteractions() {
  const stop = (e) => e.preventDefault()
  document.addEventListener('contextmenu', stop)
  document.addEventListener('dragstart', stop)
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop))
  const multi = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault() }
  document.addEventListener('touchstart', multi, { passive: false })
  document.addEventListener('touchmove', multi, { passive: false })
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault() }, { passive: false })
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey
    const c = e.code
    const blocked =
      e.key === 'F12' ||
      (mod && e.shiftKey && (c === 'KeyI' || c === 'KeyJ' || c === 'KeyC')) ||
      (mod && c === 'KeyU') ||
      (e.metaKey && e.altKey && (c === 'KeyI' || c === 'KeyJ' || c === 'KeyC' || c === 'KeyU')) ||
      (mod && (c === 'Equal' || c === 'Minus' || c === 'Digit0' || c === 'NumpadAdd' || c === 'NumpadSubtract'))
    if (blocked) { e.preventDefault(); e.stopPropagation() }
  }, true)
  document.addEventListener('pointerdown', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('[data-tap]') : null
    if (t && !t.disabled) feedback('tap')
  }, { passive: true })
}
