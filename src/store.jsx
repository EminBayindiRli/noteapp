import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { uid } from './utils'

export const emptyData = () => ({
  version: 1,
  clients: [],
  tasks: [],
  routines: [],
  debts: [],
  transactions: [],
  leads: [],
  notes: [],
  settings: { theme: 'light', name: '' },
})

const StoreCtx = createContext(null)
const LS_KEY = 'noteapp-data'

// Eski sürüm verilerini yeni yapıya taşır. Hiçbir eski alanı silmez.
const normalize = (loaded) => {
  const d = {
    ...emptyData(),
    ...(loaded || {}),
    settings: { ...emptyData().settings, ...(loaded?.settings || {}) },
  }
  // v1.2: genel görevler panoya (Yapılacak / Yapılıyor / Bitti) geçti
  if (d.tasks.some((t) => !t.clientId && !t.stage)) {
    const prio = { high: 0, med: 1, low: 2 }
    const legacy = d.tasks
      .filter((t) => !t.clientId && !t.stage)
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (prio[a.priority] ?? 1) - (prio[b.priority] ?? 1))
    const order = new Map(legacy.map((t, i) => [t.id, i]))
    d.tasks = d.tasks.map((t) => (order.has(t.id) ? { ...t, stage: t.done ? 'done' : 'todo', order: order.get(t.id) } : t))
  }
  return d
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(null)
  const [restored, setRestored] = useState(false)
  const timer = useRef(null)
  const latest = useRef(null)

  useEffect(() => {
    ;(async () => {
      let loaded = null
      try {
        if (window.api) {
          const res = await window.api.load()
          loaded = res?.data ?? null
          if (res?.restored) setRestored(true)
        } else loaded = JSON.parse(localStorage.getItem(LS_KEY) || 'null')
      } catch {}
      setData(normalize(loaded))
    })()
  }, [])

  const write = (d) => {
    if (window.api) window.api.save(d)
    else localStorage.setItem(LS_KEY, JSON.stringify(d))
  }

  const persist = useCallback((d) => {
    latest.current = d
    clearTimeout(timer.current)
    timer.current = setTimeout(() => write(d), 250)
  }, [])

  useEffect(() => {
    // Kapanışta bekleyen son değişikliği senkron yaz
    const flush = () => {
      if (!latest.current) return
      clearTimeout(timer.current)
      if (window.api) window.api.saveSync(latest.current)
      else write(latest.current)
    }
    window.addEventListener('beforeunload', flush)
    return () => window.removeEventListener('beforeunload', flush)
  }, [])

  const update = useCallback(
    (fn) =>
      setData((prev) => {
        const next = fn(prev)
        persist(next)
        return next
      }),
    [persist],
  )

  const api = {
    data,
    restored,
    dismissRestored: () => setRestored(false),
    update,
    replaceAll: (d) => update(() => normalize(d)),
    add: (col, item) => {
      const it = { id: uid(), createdAt: new Date().toISOString(), ...item }
      update((p) => ({ ...p, [col]: [it, ...p[col]] }))
      return it
    },
    patch: (col, id, changes) =>
      update((p) => ({
        ...p,
        [col]: p[col].map((x) => (x.id === id ? { ...x, ...(typeof changes === 'function' ? changes(x) : changes) } : x)),
      })),
    remove: (col, id) => update((p) => ({ ...p, [col]: p[col].filter((x) => x.id !== id) })),
    setSetting: (k, v) => update((p) => ({ ...p, settings: { ...p.settings, [k]: v } })),
  }

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
