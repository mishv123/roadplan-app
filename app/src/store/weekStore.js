import { create } from 'zustand'
import { openStoreFresh } from '../lib/migrate.js'
import { WEEK_SCHEMA } from './schema.js'

// Tygodniowe migawki planera Balansa. Klucz: plan_week_v1.
// { weeks: { [weekKey]: { teraz, dalej, zrobione, savedAt } } }
// weekKey = poniedziałek tygodnia (lib/week.js weekId) — każdy tydzień zaczyna
// od bieżącego, pominięte niedziele nie zostawiają zaległości do nadrabiania:
// brak wpisu to pusty tydzień, nie dług.

const { state: saved, save } = openStoreFresh(WEEK_SCHEMA)

function emptyWeeks() {
  return {}
}

export function emptyWeek() {
  return { teraz: '', dalej: '', zrobione: '' }
}

export const useWeekStore = create((set, get) => ({
  weeks: (saved && saved.weeks) || emptyWeeks(),
  weekOf: (weekKey) => ((get().weeks || {})[weekKey] || null),
  saveWeek: (weekKey, snapshot) => {
    if (!weekKey) return
    const s = snapshot || {}
    set((prev) => ({
      weeks: {
        ...(prev.weeks || {}),
        [weekKey]: {
          teraz: s.teraz || '',
          dalej: s.dalej || '',
          zrobione: s.zrobione || '',
          savedAt: new Date().toISOString(),
        },
      },
    }))
  },
  clearWeek: (weekKey) =>
    set((prev) => {
      const weeks = { ...(prev.weeks || {}) }
      delete weeks[weekKey]
      return { weeks }
    }),
}))

useWeekStore.subscribe((s) => save({ weeks: s.weeks || {} }))
