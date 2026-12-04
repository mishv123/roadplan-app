import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { ARCS_SCHEMA } from './schema.js'

// Odczyt + migracja przy imporcie. `save` odmawia zapisu, gdy w localStorage
// leży stan nowszy niż ten kod — patrz lib/migrate.js.
const { state: saved, save } = openStore(ARCS_SCHEMA)

export const useArcStore = create((set, get) => ({
  done: (saved && saved.done) || {},
  isDone: (catId, n) => !!(get().done[catId] && get().done[catId][n]),
  toggle: (catId, n) =>
    set((s) => {
      const cat = { ...(s.done[catId] || {}) }
      if (cat[n]) delete cat[n]
      else cat[n] = true
      return { done: { ...s.done, [catId]: cat } }
    }),
}))

useArcStore.subscribe((s) => save({ done: s.done }))
