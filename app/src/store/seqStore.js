import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { SEQ_SCHEMA } from './schema.js'

// Sub-checklisty wewnątrz "grubych" kroków sekwencji. NIE zastępuje głównego
// togglowania kroku — to tylko wizualny licznik postępu wewnątrz
// wielotygodniowego kroku.

// Odczyt + migracja przy imporcie. `save` odmawia zapisu, gdy w localStorage
// leży stan nowszy niż ten kod — patrz lib/migrate.js.
const { state: saved, save } = openStore(SEQ_SCHEMA)

export const useSeqStore = create((set) => ({
  checked: (saved && saved.checked) || {},
  toggle: (stepId, i) =>
    set((s) => {
      const item = { ...(s.checked[stepId] || {}) }
      if (item[i]) delete item[i]
      else item[i] = true
      return { checked: { ...s.checked, [stepId]: item } }
    }),
}))

useSeqStore.subscribe((s) => save({ checked: s.checked }))
