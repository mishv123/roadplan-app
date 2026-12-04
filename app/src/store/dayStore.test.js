import { describe, it, expect, beforeEach, vi } from 'vitest'
import { VERSION_FIELD } from '../lib/migrate.js'
import { useDayStore } from './dayStore.js'

describe('dayStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useDayStore.setState({ rhythm: { stack: '', balans: '', cialo: '' }, weekendReturn: '', balanceNow: {} })
  })

  it('zapisuje rytm niedzieli', () => {
    useDayStore.getState().setRhythm({ stack: 'Demo', cialo: 'Sesja A' })
    expect(useDayStore.getState().rhythm.stack).toBe('Demo')
    expect(useDayStore.getState().rhythm.cialo).toBe('Sesja A')
  })
})

describe('dayStore — plan tygodnia', () => {
  beforeEach(() => {
    localStorage.clear()
    useDayStore.setState({ rhythm: { stack: '', balans: '', cialo: '' }, weekendReturn: '', plan: { teraz: '', dalej: '', zrobione: '' }, balanceNow: {} })
  })

  it('setPlan dopisuje sloty, clearPlan czyści', () => {
    useDayStore.getState().setPlan({ teraz: 'spacer', dalej: 'rower' })
    expect(useDayStore.getState().plan.teraz).toBe('spacer')
    expect(useDayStore.getState().plan.dalej).toBe('rower')
    useDayStore.getState().clearPlan()
    expect(useDayStore.getState().plan).toEqual({ teraz: '', dalej: '', zrobione: '' })
  })

    it('migracja v0 → v4 przez surowy string: rytm zostaje, plan i current dostają defaulty', async () => {
    vi.resetModules()
    localStorage.clear()
    localStorage.setItem(
      'plan_day_v1',
      JSON.stringify({ rhythm: { stack: 'Demo', balans: '', cialo: '' }, weekendReturn: '' }),
    )
    const { useDayStore: swiezy } = await import('./dayStore.js')
    expect(swiezy.getState().rhythm.stack).toBe('Demo')
    expect(swiezy.getState().plan).toEqual({ teraz: '', dalej: '', zrobione: '' })
    swiezy.getState().setPlan({ teraz: 'x' })
    expect(JSON.parse(localStorage.getItem('plan_day_v1'))[VERSION_FIELD]).toBe(4)
  })
})

