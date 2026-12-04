import { create } from 'zustand'
import { todayKey } from '../lib/bodyDerive.js'
import { WEEK_TEMPLATE } from '../data/bodyWeek.js'
import { openStore } from '../lib/migrate.js'
import { BODY_SCHEMA } from './schema.js'

const HIST_LIMIT = 60

// Odczyt + migracja przy imporcie. `save` odmawia zapisu, gdy w localStorage
// leży stan nowszy niż ten kod — patrz lib/migrate.js.
const { state: saved, save } = openStore(BODY_SCHEMA)

function defaults() {
  return {
    gym: { sessions: [], ex: {} },
    posture: { days: {}, ergo: {} },
    core: { step: {}, milestones: {} },
    cardio: [],
    weight: [],
    week: null,
    doses: {},
  }
}

// Scala zapis z defaultami per gałąź — brak nowej gałęzi w starym zapisie nie
// wywala loadu. To jest obrona przed płytkim scalaniem: gałąź z zapisu
// ZASTĘPUJE domyślną w całości, więc nowe pole wewnątrz gałęzi byłoby
// `undefined` mimo poprawnej wartości domyślnej w kodzie.
function load() {
  const d = defaults()
  const p = saved
  if (!p || typeof p !== 'object') return d
  return {
    gym: { ...d.gym, ...(p.gym || {}) },
    posture: { ...d.posture, ...(p.posture || {}) },
    core: { ...d.core, ...(p.core || {}) },
    cardio: Array.isArray(p.cardio) ? p.cardio : d.cardio,
    weight: Array.isArray(p.weight) ? p.weight : d.weight,
    week: p.week ?? d.week,
    doses: p.doses || d.doses,
  }
}

// Bierze tylko gałęzie danych (bez akcji).
function pick(s) {
  return {
    gym: s.gym,
    posture: s.posture,
    core: s.core,
    cardio: s.cardio,
    weight: s.weight,
    week: s.week,
    doses: s.doses,
  }
}

export const useBodyStore = create((set) => ({
  ...load(),

  logSet: (exId, { w, r }) =>
    set((s) => {
      const prev = s.gym.ex[exId] || { w: null, r: '', note: '', hist: [] }
      const hist = [...prev.hist, { d: todayKey(), w, r }].slice(-HIST_LIMIT)
      return {
        gym: {
          ...s.gym,
          ex: { ...s.gym.ex, [exId]: { ...prev, w, r, hist } },
        },
      }
    }),

  setEx: (exId, field, val) =>
    set((s) => {
      const prev = s.gym.ex[exId] || { w: null, r: '', note: '', hist: [] }
      return {
        gym: {
          ...s.gym,
          ex: { ...s.gym.ex, [exId]: { ...prev, [field]: val } },
        },
      }
    }),

  undoHist: (exId) =>
    set((s) => {
      const prev = s.gym.ex[exId]
      if (!prev || prev.hist.length === 0) return {}
      const hist = prev.hist.slice(0, -1)
      const last = hist[hist.length - 1]
      return {
        gym: {
          ...s.gym,
          ex: {
            ...s.gym.ex,
            [exId]: {
              ...prev,
              hist,
              w: last ? last.w : null,
              r: last ? last.r : '',
            },
          },
        },
      }
    }),

  logSession: (plan) =>
    set((s) => ({
      gym: { ...s.gym, sessions: [...s.gym.sessions, { d: todayKey(), plan }] },
    })),

  undoSession: (plan, date) =>
    set((s) => {
      const sessions = [...(s.gym?.sessions || [])]
      const index = sessions.map((entry) => `${entry.d}:${entry.plan}`).lastIndexOf(`${date}:${plan}`)
      if (index < 0) return {}
      sessions.splice(index, 1)
      return { gym: { ...s.gym, sessions } }
    }),

  togglePosture: (dateKey, slotId) =>
    set((s) => {
      const day = { ...(s.posture.days[dateKey] || {}) }
      if (day[slotId]) delete day[slotId]
      else day[slotId] = true
      return {
        posture: { ...s.posture, days: { ...s.posture.days, [dateKey]: day } },
      }
    }),

  toggleErgo: (id) =>
    set((s) => {
      const ergo = { ...s.posture.ergo }
      if (ergo[id]) delete ergo[id]
      else ergo[id] = true
      return { posture: { ...s.posture, ergo } }
    }),

  setCoreStep: (drillId, step) =>
    set((s) => ({
      core: {
        ...s.core,
        step: { ...s.core.step, [drillId]: Math.max(0, Math.min(2, step)) },
      },
    })),

  toggleMilestone: (id) =>
    set((s) => {
      const milestones = { ...s.core.milestones }
      if (milestones[id]) delete milestones[id]
      else milestones[id] = todayKey()
      return { core: { ...s.core, milestones } }
    }),

  logCardio: ({ type, min, note }) =>
    set((s) => ({
      cardio: [...s.cardio, { d: todayKey(), type, min, note }],
    })),

  removeCardio: (index) =>
    set((s) => ({
      cardio: s.cardio.filter((_, i) => i !== index),
    })),

  logWeight: (kg) =>
    set((s) => {
      const d = todayKey()
      const weight = s.weight.filter((w) => w.d !== d)
      return { weight: [...weight, { d, kg }] }
    }),

  setWeek: (mapping) => set(() => ({ week: mapping })),

  resetWeek: () => set(() => ({ week: null })),

  moveSlot: (fromDay, index, toDay) =>
    set((s) => {
      // Materializuj default przy pierwszej zmianie (deep copy szablonu).
      const base =
        s.week ||
        Object.fromEntries(
          Object.entries(WEEK_TEMPLATE).map(([k, v]) => [k, [...v]])
        )
      const week = { ...base, [fromDay]: [...base[fromDay]] }
      const [slot] = week[fromDay].splice(index, 1)
      if (slot === undefined) return {}
      week[toDay] = [...(base[toDay] || []), slot]
      return { week }
    }),

  setDose: (id, val) =>
    set((s) => ({ doses: { ...s.doses, [id]: val } })),

  resetDose: (id) =>
    set((s) => {
      const doses = { ...s.doses }
      delete doses[id]
      return { doses }
    }),
}))

useBodyStore.subscribe((s) => save(pick(s)))
