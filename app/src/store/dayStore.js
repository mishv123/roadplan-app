import { create } from 'zustand'
import { BALANCE_DEFAULT_PRIORITIES, BALANCE_PRIORITIES } from '../data/balanceAreas.js'
import { openStore } from '../lib/migrate.js'
import { DAY_SCHEMA } from './schema.js'

const { state: saved, save } = openStore(DAY_SCHEMA)

function emptyRhythm() {
  return { stack: '', balans: '', cialo: '' }
}

function emptyPlan() {
  return { teraz: '', dalej: '', zrobione: '' }
}

export const useDayStore = create((set) => ({
  rhythm: (saved && saved.rhythm) || emptyRhythm(),
  weekendReturn: (saved && saved.weekendReturn) || '',
  plan: (saved && saved.plan) || emptyPlan(),
  balancePriorities: { ...BALANCE_DEFAULT_PRIORITIES, ...((saved && saved.balancePriorities) || {}) },
  balanceNow: { ...((saved && saved.balanceNow) || {}) },
  setRhythm: (patch) =>
    set((s) => ({
      rhythm: { ...(s.rhythm || emptyRhythm()), ...(patch || {}) },
    })),
  setWeekendReturn: (weekendReturn) => set({ weekendReturn: weekendReturn || '' }),
  setPlan: (patch) =>
    set((s) => ({
      plan: { ...(s.plan || emptyPlan()), ...(patch || {}) },
    })),
  clearPlan: () => set({ plan: emptyPlan() }),
  setBalancePriority: (areaId, priority) => {
    if (!areaId || !BALANCE_PRIORITIES.includes(priority)) return
    set((s) => ({ balancePriorities: { ...BALANCE_DEFAULT_PRIORITIES, ...(s.balancePriorities || {}), [areaId]: priority } }))
  },
  setBalanceNow: (areaId, value) => {
    if (!areaId) return
    set((s) => ({ balanceNow: { ...(s.balanceNow || {}), [areaId]: String(value || '') } }))
  },
}))

useDayStore.subscribe((s) =>
  save({
    rhythm: s.rhythm || emptyRhythm(),
    weekendReturn: s.weekendReturn || '',
    plan: s.plan || emptyPlan(),
    balancePriorities: s.balancePriorities || BALANCE_DEFAULT_PRIORITIES,
    balanceNow: s.balanceNow || {},
  }),
)
