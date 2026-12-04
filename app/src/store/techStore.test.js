import { describe, it, expect, beforeEach, vi } from 'vitest'

const KEY = 'plan_tech_v1'

describe('techStore', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('startuje pusty gdy brak danych', async () => {
    const { useTechStore } = await import('./techStore.js')
    expect(useTechStore.getState().done).toEqual({})
  })

  it('toggle zapisuje i cofa poziom, persystuje do plan_tech_v1', async () => {
    const { useTechStore } = await import('./techStore.js')
    useTechStore.getState().toggle('python-core', 1)
    expect(useTechStore.getState().isDone('python-core', 1)).toBe(true)
    expect(JSON.parse(localStorage.getItem(KEY)).done['python-core']['1']).toBe(true)
    useTechStore.getState().toggle('python-core', 1)
    expect(useTechStore.getState().isDone('python-core', 1)).toBe(false)
  })

  it('maxLvl zwraca najwyższy odhaczony poziom', async () => {
    const { useTechStore } = await import('./techStore.js')
    expect(useTechStore.getState().maxLvl('postgis')).toBe(0)
    useTechStore.getState().toggle('postgis', 1)
    useTechStore.getState().toggle('postgis', 2)
    expect(useTechStore.getState().maxLvl('postgis')).toBe(2)
    useTechStore.getState().toggle('postgis', 1)
    expect(useTechStore.getState().maxLvl('postgis')).toBe(2)
  })

  it('ładuje istniejący stan z plan_tech_v1', async () => {
    localStorage.setItem(KEY, JSON.stringify({ done: { 'sql-core': { 1: true } } }))
    const { useTechStore } = await import('./techStore.js')
    expect(useTechStore.getState().isDone('sql-core', 1)).toBe(true)
  })

  it('NIE dotyka plan_merge_v1 ani plan_arcs_v1', async () => {
    localStorage.setItem('plan_merge_v1', JSON.stringify({ taskChecked: { x: true } }))
    localStorage.setItem('plan_arcs_v1', JSON.stringify({ done: { python: { 1: true } } }))
    const { useTechStore } = await import('./techStore.js')
    useTechStore.getState().toggle('python-core', 1)
    expect(JSON.parse(localStorage.getItem('plan_merge_v1')).taskChecked).toEqual({ x: true })
    expect(JSON.parse(localStorage.getItem('plan_arcs_v1')).done.python['1']).toBe(true)
  })

  it('uszkodzony JSON → pusty stan', async () => {
    localStorage.setItem(KEY, '{zepsute')
    const { useTechStore } = await import('./techStore.js')
    expect(useTechStore.getState().done).toEqual({})
  })
})
