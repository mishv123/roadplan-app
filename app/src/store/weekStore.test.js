import { describe, it, expect, beforeEach, vi } from 'vitest'
import { VERSION_FIELD } from '../lib/migrate.js'

// Reguła migracji: test idzie PRZEZ localStorage — surowy string, potem import store'u.

async function swiezyStore() {
  vi.resetModules()
  return (await import('./weekStore.js')).useWeekStore
}

describe('weekStore — plan_week_v1', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('pusty localStorage → puste tygodnie, zapis dostaje __v: 1', async () => {
    const store = await swiezyStore()
    expect(store.getState().weeks).toEqual({})
    store.getState().saveWeek('2026-09-07', { teraz: 'a', dalej: 'b', zrobione: 'c' })
    const raw = JSON.parse(localStorage.getItem('plan_week_v1'))
    expect(raw[VERSION_FIELD]).toBe(1)
    expect(raw.weeks['2026-09-07'].teraz).toBe('a')
    expect(raw.weeks['2026-09-07'].savedAt).toBeTruthy()
  })

  it('zapis w wersji 0 (bez pola wersji) wczytuje się', async () => {
    localStorage.setItem('plan_week_v1', JSON.stringify({ weeks: { '2026-09-07': { teraz: 'x' } } }))
    const store = await swiezyStore()
    expect(store.getState().weeks['2026-09-07'].teraz).toBe('x')
  })

  it('stan z NOWSZEJ wersji kodu → backup surowego stringa + defaulty, zapis działa', async () => {
    const nowszy = JSON.stringify({
      weeks: { '2099-01-01': { teraz: 'przyszłość' } },
      [VERSION_FIELD]: 99,
    })
    localStorage.setItem('plan_week_v1', nowszy)
    const store = await swiezyStore()
    expect(store.getState().weeks).toEqual({})
    expect(localStorage.getItem('plan_week_v1.bak.v99')).toBe(nowszy)
    store.getState().saveWeek('2026-09-07', { teraz: 'nowe' })
    const raw = JSON.parse(localStorage.getItem('plan_week_v1'))
    expect(raw[VERSION_FIELD]).toBe(1)
    expect(raw.weeks['2026-09-07'].teraz).toBe('nowe')
  })

  it('clearWeek usuwa tydzień, weekOf zwraca null dla brakującego', async () => {
    const store = await swiezyStore()
    store.getState().saveWeek('2026-09-07', { teraz: 'a' })
    expect(store.getState().weekOf('2026-09-07').teraz).toBe('a')
    expect(store.getState().weekOf('1999-01-01')).toBeNull()
    store.getState().clearWeek('2026-09-07')
    expect(store.getState().weekOf('2026-09-07')).toBeNull()
  })

  it('uszkodzony JSON → defaulty, zapis znów działa', async () => {
    localStorage.setItem('plan_week_v1', '{zepsute')
    const store = await swiezyStore()
    expect(store.getState().weeks).toEqual({})
    store.getState().saveWeek('2026-09-07', { teraz: 'a' })
    expect(JSON.parse(localStorage.getItem('plan_week_v1'))[VERSION_FIELD]).toBe(1)
  })
})
