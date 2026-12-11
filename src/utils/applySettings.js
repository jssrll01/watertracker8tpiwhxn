const mqDark = window.matchMedia('(prefers-color-scheme: dark)')
const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let current = null

function isLight(hex) {
  const n = parseInt(hex.slice(1), 16)
  const lin = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255) > 0.6
}

export function applySettings(s) {
  current = s
  const r = document.documentElement
  const dark = s.theme === 'dark' || (s.theme === 'system' && mqDark.matches)
  r.dataset.theme = dark ? 'dark' : 'light'
  r.dataset.radius = s.radius
  r.dataset.density = s.density === 'compact' ? 'compact' : 'comfortable'
  r.dataset.motion = s.reducedMotion || mqMotion.matches ? 'reduced' : 'full'
  r.style.setProperty('--fs-scale', String(s.fontScale))
  r.style.setProperty('--accent', s.accent)
  r.style.setProperty('--on-accent', isLight(s.accent) ? '#0b1215' : '#ffffff')
  const m = document.querySelector('meta[name=theme-color]')
  if (m) m.setAttribute('content', dark ? '#0b1215' : s.accent)
}

export function watchSystem() {
  const f = () => { if (current) applySettings(current) }
  ;[mqDark, mqMotion].forEach((mq) => (mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f)))
}
