import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { TECH_SCHEMA } from './schema.js'

// Odczyt + migracja przy imporcie. `save` odmawia zapisu, gdy w localStorage
// leży stan nowszy niż ten kod — patrz lib/migrate.js.
const { state: saved, save } = openStore(TECH_SCHEMA)

export const useTechStore = create((set, get) => ({
  done: (saved && saved.done) || {},
  isDone: (techId, lvl) => !!(get().done[techId] && get().done[techId][lvl]),
  maxLvl: (techId) => {
    const lvls = Object.keys(get().done[techId] || {})
      .filter((k) => get().done[techId][k])
      .map(Number)
    return lvls.length ? Math.max(...lvls) : 0
  },
  toggle: (techId, lvl) =>
    set((s) => {
      const tech = { ...(s.done[techId] || {}) }
      if (tech[lvl]) delete tech[lvl]
      else tech[lvl] = true
      return { done: { ...s.done, [techId]: tech } }
    }),
}))

useTechStore.subscribe((s) => save({ done: s.done }))
