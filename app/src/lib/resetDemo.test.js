import { describe, it, expect, beforeEach } from 'vitest'
import { resetDemoState } from './resetDemo.js'

describe('resetDemoState', () => {
  beforeEach(() => localStorage.clear())

  it('usuwa klucze plan_*, a obce zostawia', () => {
    localStorage.setItem('plan_merge_v1', JSON.stringify({ taskChecked: { a: true } }))
    localStorage.setItem('plan_day_v1', JSON.stringify({ plan: { teraz: 'x' } }))
    localStorage.setItem('obcy_klucz', 'zostaje')
    localStorage.setItem('inna_aplikacja', 'też zostaje')

    const usuniete = resetDemoState()

    expect(usuniete.sort()).toEqual(['plan_day_v1', 'plan_merge_v1'])
    expect(localStorage.getItem('plan_merge_v1')).toBeNull()
    expect(localStorage.getItem('plan_day_v1')).toBeNull()
    expect(localStorage.getItem('obcy_klucz')).toBe('zostaje')
    expect(localStorage.getItem('inna_aplikacja')).toBe('też zostaje')
  })

  it('jest bezpieczna, gdy nie ma czego czyścić', () => {
    expect(resetDemoState()).toEqual([])
    expect(localStorage.length).toBe(0)
  })

  it('nie wymaga globalnego localStorage — przyjmuje magazyn jawnie', () => {
    const dane = new Map([['plan_week_v1', '{}'], ['obcy', '1']])
    const magazyn = {
      get length() {
        return dane.size
      },
      key: (i) => [...dane.keys()][i],
      removeItem: (k) => dane.delete(k),
    }

    expect(resetDemoState(magazyn)).toEqual(['plan_week_v1'])
    expect([...dane.keys()]).toEqual(['obcy'])
  })
})
