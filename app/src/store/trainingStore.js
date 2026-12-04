import { create } from 'zustand'
import { openStore } from '../lib/migrate.js'
import { TRAINING_SCHEMA } from './schema.js'
import { ROUTINES, routineExercises } from '../data/trainingRoutines.js'

const modes = ['strength', 'mobility']
export const START_WEEK = ['strength', 'strength', 'mobility', 'strength', 'mobility', 'strength', 'mobility']
export const REGULAR_WEEK = START_WEEK
export const CARDIO_CHOICES = ['rower', 'basen', 'bieganie']

export function createTrainingStore(storage = localStorage) {
  const opened = openStore(TRAINING_SCHEMA, storage)
  const saved = opened.status === 'newer-refused' ? null : opened.state
  const prefs = saved?.preferences || {}
  const store = create((set) => ({
    sessions: (Array.isArray(saved?.sessions) ? saved.sessions : []).filter((s) => s && typeof s.id === 'string' && typeof s.date === 'string' && Array.isArray(s.items)),
    preferences: {
      phase: prefs.phase === 'regular' ? 'regular' : 'start',
      cardio: CARDIO_CHOICES.includes(prefs.cardio) ? prefs.cardio : 'rower',
      week: Array.isArray(prefs.week) && prefs.week.length === 7 ? prefs.week.map((mode) => mode === 'strength' ? 'strength' : 'mobility') : null,
      cycleStart: /^\d{4}-\d{2}-\d{2}$/.test(prefs.cycleStart || '') ? prefs.cycleStart : '2026-01-05',
    },
    storageIssue: opened.status === 'newer-refused' ? 'Zapis pochodzi z nowszej wersji aplikacji. Nie nadpisujemy go; otwórz aktualną wersję.' : '',
    saveSession: ({ routineId, variant, date, items }) => {
      if (opened.status === 'newer-refused') return false
      if (!ROUTINES.some((r) => r.id === routineId) || !['full', 'short'].includes(variant)) return false
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return false
      const expected = routineExercises(routineId, variant)
      if (items?.length !== expected.length || !items.some((i) => i.status === 'done')) return false
      if (!expected.every((ex, i) => items[i]?.id === ex.id && ['done', 'skipped'].includes(items[i]?.status))) return false
      const id = crypto.randomUUID()
      set((s) => ({ sessions: [...s.sessions, {
        id, date, routineId, variant,
        // Dawka przy wykonaniu zostaje faktem historycznym po zmianie treści.
        items: expected.map((ex, i) => ({ id: ex.id, name: ex.name, dose: ex.dose, status: items[i].status })),
      }] }))
      return id
    },
    removeSession: (id) => {
      if (opened.status === 'newer-refused') return
      set((s) => ({ sessions: s.sessions.filter((session) => session.id !== id) }))
    },
    setPreference: (key, value) => {
      if (opened.status === 'newer-refused') return
      if (key === 'phase' && !['start', 'regular'].includes(value)) return
      if (key === 'cardio' && !CARDIO_CHOICES.includes(value)) return
      if (!['phase', 'cardio'].includes(key)) return
      set((s) => ({ preferences: { ...s.preferences, [key]: value } }))
    },
    setDay: (index, value) => {
      if (opened.status === 'newer-refused' || !Number.isInteger(index) || index < 0 || index > 6 || !modes.includes(value)) return
      set((s) => {
        const week = [...(s.preferences.week || (s.preferences.phase === 'regular' ? REGULAR_WEEK : START_WEEK))]
        week[index] = value
        return { preferences: { ...s.preferences, week } }
      })
    },
    resetWeek: () => {
      if (opened.status !== 'newer-refused') set((s) => ({ preferences: { ...s.preferences, week: null } }))
    },
  }))
  store.subscribe((s, prev) => {
    if (s.sessions === prev.sessions && s.preferences === prev.preferences) return
    if (opened.status === 'newer-refused') return
    try {
      storage.setItem(TRAINING_SCHEMA.key, JSON.stringify({ sessions: s.sessions, preferences: s.preferences, __v: TRAINING_SCHEMA.version }))
      if (s.storageIssue) store.setState({ storageIssue: '' })
    } catch {
      store.setState({ storageIssue: 'Zapis na urządzeniu nie powiódł się. Dane są w tej otwartej karcie; nie zamykaj jej przed odzyskaniem miejsca.' })
    }
  })
  return store
}

export const useTrainingStore = createTrainingStore()
