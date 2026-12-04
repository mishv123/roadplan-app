import { describe, it, expect, beforeEach, vi } from 'vitest'

const KEY = 'plan_arcs_v1'

describe('arcStore', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('startuje pusty gdy brak danych', async () => {
    const { useArcStore } = await import('./arcStore.js')
    expect(useArcStore.getState().done).toEqual({})
  })

  it('toggle zapisuje i cofa orbitę, persystuje do plan_arcs_v1', async () => {
    const { useArcStore } = await import('./arcStore.js')
    useArcStore.getState().toggle('python', 1)
    expect(useArcStore.getState().isDone('python', 1)).toBe(true)
    expect(JSON.parse(localStorage.getItem(KEY)).done.python['1']).toBe(true)
    useArcStore.getState().toggle('python', 1)
    expect(useArcStore.getState().isDone('python', 1)).toBe(false)
  })


  it('ładuje istniejący stan z plan_arcs_v1', async () => {
    localStorage.setItem(KEY, JSON.stringify({ done: { gis: { '1': true } } }))
    const { useArcStore } = await import('./arcStore.js')
    expect(useArcStore.getState().isDone('gis', 1)).toBe(true)
  })

  it('NIE dotyka klucza plan_merge_v1', async () => {
    localStorage.setItem('plan_merge_v1', JSON.stringify({ taskChecked: { x: true } }))
    const { useArcStore } = await import('./arcStore.js')
    useArcStore.getState().toggle('python', 1)
    expect(JSON.parse(localStorage.getItem('plan_merge_v1')).taskChecked).toEqual({ x: true })
  })

  it('uszkodzony JSON → pusty stan', async () => {
    localStorage.setItem(KEY, '{zepsute')
    const { useArcStore } = await import('./arcStore.js')
    expect(useArcStore.getState().done).toEqual({})
  })
})
