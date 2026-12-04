import { describe, it, expect } from 'vitest'
import { SKILLS } from './skills.js'
import { GYM_PLANS } from './gym.js'
import { SKILL_GROUPS, BODY_ROUTINES } from './groupsBody.js'
import { SKILL_TO_NODE, tierOf } from './constants.js'

describe('ported data integrity', () => {
  it('SKILLS to jeden fikcyjny tor demo', () => {
    expect(SKILLS).toHaveLength(1)
    expect(SKILLS[0].id).toBe('demo-nauka')
    expect(SKILLS[0].phases.length).toBeGreaterThan(0)
  })

  it('GYM_PLANS i BODY_ROUTINES nie są puste', () => {
    expect(GYM_PLANS.length).toBeGreaterThan(0)
    expect(BODY_ROUTINES.length).toBe(4)
  })

  it('SKILL_GROUPS zawiera grupę body z 4 rutynami', () => {
    const body = SKILL_GROUPS.find((g) => g.id === 'body')
    expect(body.ids).toEqual(['mobilnosc', 'kalistenika', 'silownia', 'cardio'])
  })

  it('grupy nie odwołują się do usuniętych identyfikatorów', () => {
    const ids = SKILL_GROUPS.flatMap((group) => group.ids)
    expect(ids).toEqual(['demo-nauka', 'mobilnosc', 'kalistenika', 'silownia', 'cardio'])
  })

  it('tierOf i SKILL_TO_NODE działają zgodnie z oczekiwaniami', () => {
    expect(tierOf(1)).toBe('S')
    expect(tierOf(5)).toBe('A')
    expect(SKILL_TO_NODE.python).toBe('python')
  })
})
