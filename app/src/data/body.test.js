import { describe, it, expect } from 'vitest'
import { GYM_AB, COACH_EXTRA, MUSCLES_EXTRA, GYM_RULES } from './bodyPlans.js'
import { FHP_ROUTINE, FHP_SLOTS, ERGO_CHECKLIST } from './bodyPosture.js'
import { CORE_DRILLS, MILESTONES } from './bodyCore.js'
import { CARDIO_RULES, CARDIO_TYPES, STRETCH_EVENING, MOBILITY_PRE } from './bodyCardio.js'
import { WEEK_TEMPLATE, SLOT_LABELS } from './bodyWeek.js'
import { GYM_COACH, EXERCISE_MUSCLES } from './gym.js'

describe('bodyPlans — plan dwóch sesji A/B', () => {
  it('ma dwie sesje o właściwej długości', () => {
    expect(GYM_AB.map((p) => p.id)).toEqual(['A', 'B'])
    expect(GYM_AB[0].ex).toHaveLength(6)
    expect(GYM_AB[1].ex).toHaveLength(5)
  })
  it('każde ćwiczenie ma unikalny id, dawkę i działający ref', () => {
    const all = GYM_AB.flatMap((p) => p.ex)
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length)
    for (const e of all) {
      expect(e.dose, e.id).toBeTruthy()
      const coach = GYM_COACH[e.ref] || COACH_EXTRA[e.ref]
      expect(coach, `coach ${e.id}→${e.ref}`).toBeTruthy()
      const mus = EXERCISE_MUSCLES[e.ref] || MUSCLES_EXTRA[e.ref]
      expect(mus && mus.p.length, `muscles ${e.ref}`).toBeTruthy()
    }
  })
  it('zasady są ogólne i nie zawierają profilu żywienia', () => {
    expect(GYM_RULES.join(' ')).toMatch(/zapasie/)
  })
})

describe('bodyPosture — przykładowa rutyna postawy', () => {
  it('rutyna ma 4 pozycje, 3 sloty dnia i 4 punkty ergonomii', () => {
    expect(FHP_ROUTINE).toHaveLength(4)
    for (const x of FHP_ROUTINE) expect(x.dose, x.id).toBeTruthy()
    expect(FHP_SLOTS.map((s) => s.id)).toEqual(['m', 's', 'e'])
    expect(ERGO_CHECKLIST).toHaveLength(4)
  })
})

describe('bodyCore — progresje i milestones', () => {
  it('3 progresje × 3 kroki i 3 przykładowe milestones', () => {
    expect(CORE_DRILLS).toHaveLength(3)
    for (const d of CORE_DRILLS) expect(d.steps, d.id).toHaveLength(3)
    expect(MILESTONES.map((m) => m.id)).toEqual(['plank60', 'pushups15', 'run5k'])
  })
})

describe('bodyCardio + bodyWeek', () => {
  it('cardio: zasady, typy, rozciąganie i mobilność', () => {
    expect(CARDIO_RULES.length).toBeGreaterThan(2)
    expect(CARDIO_TYPES.length).toBeGreaterThanOrEqual(4)
    expect(STRETCH_EVENING).toHaveLength(5)
    expect(MOBILITY_PRE).toHaveLength(5)
  })
  it('tydzień: 7 dni, 2 sloty siłowe, każdy slot ma etykietę', () => {
    expect(Object.keys(WEEK_TEMPLATE)).toEqual(['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7'])
    const slots = Object.values(WEEK_TEMPLATE).flat()
    expect(slots.filter((s) => s === 'sila')).toHaveLength(2)
    for (const s of new Set(slots)) expect(SLOT_LABELS[s], s).toBeTruthy()
  })
})
