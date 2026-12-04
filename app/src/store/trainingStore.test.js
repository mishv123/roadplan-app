import { beforeEach, describe, expect, it } from 'vitest'
import { createTrainingStore } from './trainingStore.js'
import { routineExercises } from '../data/trainingRoutines.js'
import { exportBackup, importBackup } from '../lib/backup.js'

const key = 'plan_training_v1'
function session(overrides = {}) {
  return { routineId: 'morning', variant: 'short', date: '2026-09-05', items: routineExercises('morning', 'short').map((ex, i) => ({ id: ex.id, status: i === 1 ? 'skipped' : 'done' })), ...overrides }
}

describe('trainingStore — zapis rutyn', () => {
  beforeEach(() => localStorage.clear())
  it('zapisuje częściowy krótki wariant i odtwarza dawki ze stringa localStorage', () => {
    localStorage.setItem('plan_body_v1', JSON.stringify({ __v: 1, gym: { sessions: [{ d: '2026-08-01', plan: 'B' }] }, posture: { days: { '2026-08-01': { m: true } } } }))
    const old = localStorage.getItem('plan_body_v1')
    const store = createTrainingStore()
    const id = store.getState().saveSession(session())
    const raw = JSON.parse(localStorage.getItem(key))
    expect(raw.__v).toBe(2)
    expect(raw.sessions[0]).toMatchObject({ id, variant: 'short', date: '2026-09-05' })
    expect(raw.sessions[0].items[1]).toMatchObject({ id: 'slides', status: 'skipped', dose: '8 spokojnych powtórzeń' })
    expect(createTrainingStore().getState().sessions).toEqual(raw.sessions)
    expect(localStorage.getItem('plan_body_v1')).toBe(old)
  })
  it('nowy klucz i stara historia wracają razem z eksportu/importu', () => {
    const store = createTrainingStore()
    store.getState().saveSession(session())
    store.getState().setPreference('cardio', 'basen')
    localStorage.setItem('plan_body_v1', JSON.stringify({ __v: 1, gym: { ex: { fa1: { hist: [{ d: '2026-09-01', w: 12, r: '10' }] } } } }))
    const expected = JSON.parse(localStorage.getItem(key))
    const oldBody = JSON.parse(localStorage.getItem('plan_body_v1'))
    const backup = JSON.parse(JSON.stringify(exportBackup()))
    localStorage.clear()
    expect(importBackup(backup).imported).toContain(key)
    expect(JSON.parse(localStorage.getItem(key))).toEqual(expected)
    expect(JSON.parse(localStorage.getItem('plan_body_v1'))).toEqual(oldBody)
    expect(createTrainingStore().getState().preferences.cardio).toBe('basen')
  })
  it('nie nadpisuje stanu z przyszłości i nie pokazuje go jako działającej historii', () => {
    const raw = '{"__v":99,"sessions":[{"id":"future","date":"2026-09-05","items":[]}],"future":true}'
    localStorage.setItem(key, raw)
    const s = createTrainingStore().getState()
    expect(s.sessions).toEqual([])
    expect(s.storageIssue).toMatch(/nowszej wersji/)
    expect(s.saveSession(session())).toBe(false)
    s.setDay(0, 'cardio'); s.setPreference('phase', 'regular'); s.removeSession('future')
    expect(localStorage.getItem(key)).toBe(raw)
  })
  it('odrzuca obce ćwiczenia, brak decyzji i całkowicie pominiętą sesję', () => {
    const s = createTrainingStore().getState()
    expect(s.saveSession(session({ items: [] }))).toBe(false)
    expect(s.saveSession(session({ items: session().items.map((i) => ({ ...i, status: 'skipped' })) }))).toBe(false)
    expect(s.saveSession(session({ items: [{ id: 'unknown', status: 'done' }] }))).toBe(false)
    expect(s.saveSession(session({ variant: 'unknown' }))).toBe(false)
    expect(localStorage.getItem(key)).toBeNull()
  })
  it('cofa konkretną sesję, zachowuje wcześniejszą i nie tworzy zaległości', () => {
    const store = createTrainingStore()
    const first = store.getState().saveSession(session({ date: '2026-09-01' }))
    const second = store.getState().saveSession(session())
    store.getState().removeSession(second)
    expect(store.getState().sessions.map((s) => s.id)).toEqual([first])
    expect(store.getState().sessions.some((s) => s.date === '2026-09-05')).toBe(false)
  })
  it('obsługuje błędny JSON i nieprawidłowe gałęzie bez crasha', () => {
    localStorage.setItem(key, '{bad')
    expect(createTrainingStore().getState().sessions).toEqual([])
    localStorage.setItem(key, JSON.stringify({ __v: 1, sessions: [null, {}], preferences: { week: [], cardio: 'x' } }))
    const s = createTrainingStore().getState()
    expect(s.sessions).toEqual([])
    expect(s.preferences).toEqual({ phase: 'start', cardio: 'rower', week: null, cycleStart: '2026-01-05' })
  })
  it('jawnie informuje o braku miejsca i zachowuje stan w pamięci', () => {
    const storage = { getItem: () => null, setItem: () => { throw new Error('quota') } }
    const store = createTrainingStore(storage)
    store.getState().saveSession(session())
    expect(store.getState().sessions).toHaveLength(1)
    expect(store.getState().storageIssue).toMatch(/nie powiódł/)
  })
  it('zmiana etapu zachowuje własne dni; reset wraca do szablonu', () => {
    const store = createTrainingStore()
    store.getState().setDay(0, 'mobility')
    store.getState().setPreference('phase', 'regular')
    expect(store.getState().preferences.week[0]).toBe('mobility')
    store.getState().resetWeek()
    expect(store.getState().preferences.week).toBeNull()
  })
})
