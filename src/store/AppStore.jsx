import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { STORAGE_KEY, clearStorage, defaultData, flushSave, isStorageAvailable, loadData, normalize, scheduleSave } from '../utils/storage.js'
import { applySettings } from '../utils/applySettings.js'
import { setFeedbackConfig } from '../utils/interactions.js'
import { getDrink } from '../utils/drinks.js'
import { buildIndex, goalForDay } from '../utils/stats.js'
import { dateKey } from '../utils/date.js'
import { uid } from '../utils/helpers.js'

const DataCtx = createContext(null)
const DerivedCtx = createContext(null)
const ActionsCtx = createContext(null)
const StatusCtx = createContext(null)

const byTs = (a, b) => a.ts - b.ts

function reducer(state, a) {
  switch (a.type) {
    case 'patch': return { ...state, [a.section]: { ...state[a.section], ...a.value } }
    case 'set': return { ...state, [a.section]: a.value }
    case 'addEntry': {
      const last = state.entries[state.entries.length - 1]
      const entries = last && a.entry.ts < last.ts ? [...state.entries, a.entry].sort(byTs) : [...state.entries, a.entry]
      return { ...state, entries }
    }
    case 'updateEntry':
      return { ...state, entries: state.entries.map((e) => (e.id === a.id ? { ...e, ...a.patch } : e)).sort(byTs) }
    case 'deleteEntry': return { ...state, entries: state.entries.filter((e) => e.id !== a.id) }
    case 'unlock': return { ...state, game: { ...state.game, unlocked: { ...state.game.unlocked, ...a.map } } }
    case 'claim':
      return { ...state, game: { ...state.game, claimed: { ...state.game.claimed, [a.id]: Date.now() }, bonusXp: state.game.bonusXp + a.xp } }
    case 'replace': return a.data
    default: return state
  }
}

export function AppProvider({ children }) {
  const [boot] = useState(loadData)
  const [state, dispatch] = useReducer(reducer, boot.data)
  const ref = useRef(state)
  ref.current = state
  const first = useRef(true)
  const skipSave = useRef(false)

  useLayoutEffect(() => {
    applySettings(state.settings)
    setFeedbackConfig(state.settings)
  }, [state.settings])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (skipSave.current) { skipSave.current = false; return }
    scheduleSave(state)
  }, [state])

  useEffect(() => {
    const flush = () => flushSave()
    const vis = () => { if (document.visibilityState === 'hidden') flushSave() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', vis)
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      try { skipSave.current = true; dispatch({ type: 'replace', data: normalize(JSON.parse(e.newValue)) }) } catch (err) { skipSave.current = false }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const days = useMemo(() => buildIndex(state.entries), [state.entries])
  const goalFor = useMemo(() => (k) => goalForDay(state.goals, k), [state.goals])
  const derived = useMemo(() => ({ days, goalFor }), [days, goalFor])

  const actions = useMemo(() => {
    const patch = (section) => (value) => dispatch({ type: 'patch', section, value })
    const setPresets = (list) => dispatch({ type: 'set', section: 'presets', value: list })
    return {
      addEntry({ ml, type = 'water', note = '', ts }) {
        const entry = { id: uid(), ts: ts || Date.now(), ml: Math.round(ml), type, factor: getDrink(type).factor, note: String(note).trim().slice(0, 200) }
        dispatch({ type: 'addEntry', entry })
        return entry
      },
      updateEntry(id, p) {
        const next = { ...p }
        if (p.type) next.factor = getDrink(p.type).factor
        if (p.ml) next.ml = Math.round(p.ml)
        dispatch({ type: 'updateEntry', id, patch: next })
      },
      deleteEntry(id) {
        const e = ref.current.entries.find((x) => x.id === id)
        dispatch({ type: 'deleteEntry', id })
        return e || null
      },
      restoreEntry(entry) { dispatch({ type: 'addEntry', entry }) },
      undoLast() {
        const today = dateKey(Date.now())
        const list = ref.current.entries
        for (let i = list.length - 1; i >= 0; i--) {
          if (dateKey(list[i].ts) === today) { dispatch({ type: 'deleteEntry', id: list[i].id }); return list[i] }
        }
        return null
      },
      setSettings: patch('settings'),
      setProfile: patch('profile'),
      setGoals: patch('goals'),
      setReminders: patch('reminders'),
      setMeta: patch('meta'),
      setPresets,
      addPreset(p) {
        setPresets([...ref.current.presets, { id: uid(), label: p.label || '', ml: Math.round(p.ml), icon: p.icon || 'GlassWater', pinned: p.pinned !== false }])
      },
      updatePreset(id, p) { setPresets(ref.current.presets.map((x) => (x.id === id ? { ...x, ...p } : x))) },
      deletePreset(id) { setPresets(ref.current.presets.filter((x) => x.id !== id)) },
      movePreset(id, dir) {
        const l = ref.current.presets.slice()
        const i = l.findIndex((x) => x.id === id)
        const j = i + dir
        if (i < 0 || j < 0 || j >= l.length) return
        const t = l[i]; l[i] = l[j]; l[j] = t
        setPresets(l)
      },
      unlock(map) { dispatch({ type: 'unlock', map }) },
      claim(id, xp) { dispatch({ type: 'claim', id, xp }) },
      importData(data) { dispatch({ type: 'replace', data }) },
      resetAll() { clearStorage(); dispatch({ type: 'replace', data: defaultData() }) },
    }
  }, [])

  const status = useMemo(() => ({ loadError: boot.error, storageAvailable: isStorageAvailable(), fresh: boot.fresh }), [boot])

  return (
    <StatusCtx.Provider value={status}>
      <ActionsCtx.Provider value={actions}>
        <DataCtx.Provider value={state}>
          <DerivedCtx.Provider value={derived}>{children}</DerivedCtx.Provider>
        </DataCtx.Provider>
      </ActionsCtx.Provider>
    </StatusCtx.Provider>
  )
}

export const useData = () => useContext(DataCtx)
export const useDerived = () => useContext(DerivedCtx)
export const useActions = () => useContext(ActionsCtx)
export const useAppStatus = () => useContext(StatusCtx)
export const useSettings = () => useContext(DataCtx).settings
