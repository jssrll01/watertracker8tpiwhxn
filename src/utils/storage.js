import { isObj, uid } from './helpers.js'
import { dateKey } from './date.js'
import { DEFAULT_STAT_CARDS, DENSITIES, HOME_LAYOUT_IDS, RADII, THEMES } from './constants.js'

export const STORAGE_KEY = 'wt_data'
export const SCHEMA_VERSION = 1

let memory = null
const available = (() => {
  try { const k = '__wt_probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true } catch (e) { return false }
})()
export const isStorageAvailable = () => available

export function defaultData() {
  return {
    v: SCHEMA_VERSION,
    settings: {
      name: '', avatar: 'User', theme: 'system', accent: '#0ea5b7', fontScale: 1, radius: 'medium',
      density: 'comfortable', homeLayout: 'bottle', statCards: DEFAULT_STAT_CARDS.slice(),
      reducedMotion: false, haptics: true, sound: false, unit: 'ml', weekStart: 0, timeFormat: '12', language: 'en',
    },
    profile: { weight: 70, weightUnit: 'kg', age: 30, activity: 'moderate', hot: false, workout: false, onboarded: false },
    goals: { daily: 2000, custom: false, useWeekday: false, weekday: [null, null, null, null, null, null, null] },
    reminders: { enabled: false, interval: 60, start: '08:00', end: '22:00', quiet: true, quietStart: '22:00', quietEnd: '07:00', snoozeUntil: 0 },
    presets: [
      { id: 'p100', label: 'Sip', ml: 100, icon: 'Droplet', pinned: true },
      { id: 'p200', label: 'Small glass', ml: 200, icon: 'GlassWater', pinned: true },
      { id: 'p250', label: 'Glass', ml: 250, icon: 'GlassWater', pinned: true },
      { id: 'p330', label: 'Can', ml: 330, icon: 'CupSoda', pinned: true },
      { id: 'p500', label: 'Bottle', ml: 500, icon: 'GlassWater', pinned: true },
      { id: 'p750', label: 'Large bottle', ml: 750, icon: 'GlassWater', pinned: false },
    ],
    entries: [],
    game: { unlocked: {}, bonusXp: 0, claimed: {} },
    meta: { createdAt: Date.now(), lastBackup: 0, backupSnoozedUntil: 0, installDismissed: false, tipIndex: 0 },
  }
}

const pick = (v, allowed, fb) => (allowed.indexOf(v) >= 0 ? v : fb)

function sanitizeEntries(list) {
  if (!Array.isArray(list)) return []
  const out = []
  const seen = new Set()
  for (const e of list) {
    if (!isObj(e)) continue
    const ts = Number(e.ts)
    const ml = Number(e.ml)
    if (!Number.isFinite(ts) || !Number.isFinite(ml) || ml <= 0 || ml > 10000) continue
    const id = typeof e.id === 'string' && e.id && !seen.has(e.id) ? e.id : uid()
    seen.add(id)
    const f = Number(e.factor)
    out.push({ id, ts, ml: Math.round(ml), type: typeof e.type === 'string' ? e.type : 'water',
      factor: Number.isFinite(f) && f > 0 ? f : 1, note: typeof e.note === 'string' ? e.note.slice(0, 200) : '' })
  }
  out.sort((a, b) => a.ts - b.ts)
  return out
}

function sanitizePresets(list, fallback) {
  if (!Array.isArray(list)) return fallback
  return list.filter((p) => isObj(p) && Number(p.ml) > 0).map((p) => ({
    id: typeof p.id === 'string' && p.id ? p.id : uid(),
    label: typeof p.label === 'string' ? p.label.slice(0, 24) : '',
    ml: Math.round(Number(p.ml)),
    icon: typeof p.icon === 'string' ? p.icon : 'GlassWater',
    pinned: p.pinned !== false,
  }))
}

const MIGRATIONS = {
  // 2: (d) => ({ ...d }),  future schema upgrades go here, keyed by target version
}

function migrate(d) {
  let v = Number(d.v) || 0
  let out = d
  while (v < SCHEMA_VERSION) {
    const fn = MIGRATIONS[v + 1]
    if (fn) out = fn(out)
    v += 1
  }
  return out
}

export function normalize(raw) {
  const def = defaultData()
  const d = migrate(isObj(raw) ? raw : {})
  const out = { v: SCHEMA_VERSION }
  for (const s of ['settings', 'profile', 'goals', 'reminders', 'game', 'meta']) {
    out[s] = { ...def[s], ...(isObj(d[s]) ? d[s] : {}) }
  }
  const st = out.settings
  st.theme = pick(st.theme, THEMES, 'system')
  st.radius = pick(st.radius, RADII, 'medium')
  st.density = pick(st.density, DENSITIES, 'comfortable')
  st.homeLayout = pick(st.homeLayout, HOME_LAYOUT_IDS, 'bottle')
  st.unit = pick(st.unit, ['ml', 'oz', 'cup'], 'ml')
  st.timeFormat = pick(st.timeFormat, ['12', '24'], '12')
  st.weekStart = st.weekStart === 1 ? 1 : 0
  st.fontScale = Number.isFinite(Number(st.fontScale)) ? Math.min(1.3, Math.max(0.8, Number(st.fontScale))) : 1
  if (!/^#[0-9a-fA-F]{6}$/.test(String(st.accent))) st.accent = def.settings.accent
  if (!Array.isArray(st.statCards)) st.statCards = def.settings.statCards
  const g = out.goals
  g.daily = Math.min(10000, Math.max(500, Number(g.daily) || 2000))
  g.weekday = Array.isArray(g.weekday) && g.weekday.length === 7
    ? g.weekday.map((x) => (Number(x) > 0 ? Number(x) : null)) : def.goals.weekday
  out.presets = sanitizePresets(d.presets, def.presets)
  out.entries = sanitizeEntries(d.entries)
  if (!isObj(out.game.unlocked)) out.game.unlocked = {}
  if (!isObj(out.game.claimed)) out.game.claimed = {}
  return out
}

export function loadData() {
  let raw = null
  try { raw = available ? localStorage.getItem(STORAGE_KEY) : memory } catch (e) { raw = memory }
  if (!raw) return { data: defaultData(), fresh: true, error: null }
  try {
    return { data: normalize(JSON.parse(raw)), fresh: false, error: null }
  } catch (e) {
    try { localStorage.setItem(STORAGE_KEY + '_corrupt', raw) } catch (e2) { /* ignore */ }
    return { data: defaultData(), fresh: true, error: 'Saved data could not be read and was reset. A recovery copy was kept.' }
  }
}

/* debounced persistence with status */
let status = 'idle'
const listeners = new Set()
const setStatus = (s) => { status = s; listeners.forEach((f) => f()) }
export const getSaveStatus = () => status
export const subscribeSaveStatus = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

let pending = null
let timer = null
function writeNow() {
  if (pending === null) return
  const d = pending
  pending = null
  try {
    const raw = JSON.stringify(d)
    if (available) { localStorage.setItem(STORAGE_KEY, raw); setStatus('saved') }
    else { memory = raw; setStatus('memory') }
  } catch (e) {
    try { memory = JSON.stringify(d) } catch (e2) { /* ignore */ }
    setStatus('error')
  }
}
export function scheduleSave(data) {
  pending = data
  setStatus('saving')
  clearTimeout(timer)
  timer = setTimeout(writeNow, 350)
}
export function flushSave() { clearTimeout(timer); writeNow() }
export function clearStorage() {
  pending = null
  clearTimeout(timer)
  memory = null
  try { localStorage.removeItem(STORAGE_KEY) } catch (e) { /* ignore */ }
}

/* import / export */
export function parseImport(text) {
  let obj
  try { obj = JSON.parse(text) } catch (e) { throw new Error('That file is not valid JSON.') }
  if (!isObj(obj) || !Array.isArray(obj.entries)) throw new Error('That file is not a Water Intake Tracker backup.')
  return normalize(obj)
}
export const exportJSON = (data) => JSON.stringify({ ...data, exportedAt: Date.now(), app: 'tracker' }, null, 2)
export function exportCSV(data) {
  const p = (n) => String(n).padStart(2, '0')
  const rows = ['date,time,drink,volume_ml,effective_ml,note']
  for (const e of data.entries) {
    const d = new Date(e.ts)
    let note = String(e.note || '').replace(/"/g, '""')
    if (/^[=+\-@]/.test(note)) note = "'" + note
    rows.push([dateKey(d), p(d.getHours()) + ':' + p(d.getMinutes()), e.type, e.ml, Math.round(e.ml * (e.factor || 1)), '"' + note + '"'].join(','))
  }
  return rows.join('\n')
}
export function downloadFile(name, text, mime) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
