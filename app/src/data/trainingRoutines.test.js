import { describe, expect, it } from 'vitest'
import { ROUTINES, routineExercises, routineSeconds, routineTime } from './trainingRoutines.js'
import { TRAINING_SOURCES } from './trainingSources.js'
import { STRENGTH_GUIDES, strengthPlans } from './trainingStrength.js'
import { todayTraining, adjacentStrength, strengthPlanForDate } from '../lib/trainingDay.js'

describe('kontrakt treści Ciała', () => {
  it('nie włącza szyi do rutyn, wersja krótka jest podzbiorem pełnej', () => {
    for (const r of ROUTINES) {
      expect(r.short.every((id) => r.full.includes(id))).toBe(true)
      for (const ex of routineExercises(r.id)) {
        for (const field of ['name', 'dose', 'setup', 'how', 'breath', 'feel', 'avoid', 'easier', 'stop']) expect(ex[field]?.length).toBeGreaterThan(0)
        expect(ex.sources.every((id) => TRAINING_SOURCES[id])).toBe(true)
        expect(ex.id).not.toMatch(/chin|neck|trap|levator/)
      }
    }
  })
  it('sumuje ruch i przejścia bez deklaracji nierealnych trzech minut', () => {
    expect(routineSeconds('morning')).toBe(400)
    expect(routineTime('morning')).toBe('około 7 min')
    expect(routineSeconds('evening')).toBe(495)
    expect(routineSeconds('morning', 'short')).toBeLessThan(routineSeconds('morning'))
  })
  it('ma instrukcję każdego ćwiczenia nowego cyklu, a stare dane pozostają osobno', () => {
    const ids = Object.keys(STRENGTH_GUIDES)
    for (const id of ids) {
      expect(STRENGTH_GUIDES[id].sources.every((s) => TRAINING_SOURCES[s])).toBe(true)
      expect(STRENGTH_GUIDES[id].easier).toBeTruthy()
    }
    expect(strengthPlans()[0].ex[0].dose).toBe('2 × 8–12')
    expect(strengthPlans('regular')[0].ex[0].dose).toBe('3 × 8–12')
  })
  it('tydzień wynika z daty, a nie z liczby pominiętych sesji', () => {
    expect(todayTraining({ phase: 'start' }, new Date(2026, 8, 7))).toBe('strength')
    expect(todayTraining({ phase: 'start' }, new Date(2026, 8, 13))).toBe('mobility')
    expect(adjacentStrength(['strength', 'mobility', 'mobility', 'strength', 'mobility', 'strength', 'mobility'])).toBe(false)
    const preferences = { phase: 'start', cycleStart: '2026-01-05' }
    expect(strengthPlanForDate(preferences, new Date(2026, 0, 5))?.id).toBe('a')
    expect(strengthPlanForDate(preferences, new Date(2026, 0, 8))?.id).toBe('a')
    expect(strengthPlanForDate(preferences, new Date(2026, 0, 10))?.id).toBe('b')
  })
})
