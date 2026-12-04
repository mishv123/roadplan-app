import { describe, expect, it } from 'vitest'
import { strengthPlanForDate, trainingTodayAction } from './trainingDay.js'

const preferences = { cycleStart: '2026-01-05', week: ['strength', 'strength', 'mobility', 'strength', 'mobility', 'strength', 'mobility'] }
const names = ['Sesja A', 'Sesja B', 'Sesja A', 'Sesja B', 'Sesja A', 'Sesja B', 'Sesja A', 'Sesja B']

describe('kalendarz siły', () => {
  it('naprzemiennie wybiera dwie sesje', () => {
    const dates = ['2026-01-05', '2026-01-06', '2026-01-08', '2026-01-10', '2026-01-12', '2026-01-13', '2026-01-15', '2026-01-17']
    expect(dates.map((date) => strengthPlanForDate(preferences, date)?.name)).toEqual(names)
  })

  it('pomija dni mobilności, nie tworzy długu i respektuje granice daty', () => {
    expect(strengthPlanForDate(preferences, '2026-01-07')).toBeNull()
    expect(strengthPlanForDate(preferences, '2026-01-05')).toBeTruthy()
    expect(strengthPlanForDate(preferences, '2026-01-04')).toBeNull()
    expect(strengthPlanForDate(preferences, '2026-01-11')).toBeNull()
  })

  it('wybiera mobilność według prawdziwej pory dnia', () => {
    expect(trainingTodayAction(preferences, new Date(2026, 0, 7, 8)).routineId).toBe('morning')
    expect(trainingTodayAction(preferences, new Date(2026, 0, 7, 13)).routineId).toBe('break')
    expect(trainingTodayAction(preferences, new Date(2026, 0, 7, 20)).routineId).toBe('evening')
  })
})
