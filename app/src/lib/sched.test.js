import { describe, it, expect } from 'vitest'
import * as S from './sched.js'
import { SKILLS } from '../data/skills.js'

describe('sched — edytor harmonogramów', () => {
  it('effectiveSkills: fallback do SKILLS gdy pusto', () => {
    expect(S.effectiveSkills([])).toBe(SKILLS)
    const custom = [{ id: 'x', sched: { type: 'flex' } }]
    expect(S.effectiveSkills(custom)).toBe(custom)
  })

  it('schedulableSkills pomija manual', () => {
    const skills = [
      { id: 'a', sched: { type: 'flex' } },
      { id: 'b', sched: { type: 'manual' } },
      { id: 'c', sched: { type: 'fixed' } },
    ]
    expect(S.schedulableSkills(skills).map((s) => s.id)).toEqual(['a', 'c'])
  })

  it('schedDraftFrom kopiuje pola bez mutacji oryginału', () => {
    const sk = { id: 'x', load: 'heavy', sched: { type: 'flex', targetHours: 3, blockSize: 0.5, allowedDays: [1, 2], windows: [{ from: '16:00', to: '18:00' }] } }
    const d = S.schedDraftFrom(sk, 'notatka')
    d.allowedDays.push(6)
    d.windows[0].from = '09:00'
    expect(sk.sched.allowedDays).toEqual([1, 2]) // oryginał nietknięty
    expect(sk.sched.windows[0].from).toBe('16:00')
    expect(d.note).toBe('notatka')
  })

  it('applySchedDraft (flex): zapisuje pola, sortuje dni, czyści pusty dailyLimit', () => {
    const skills = [{ id: 'x', sched: { type: 'flex', targetHours: 1 } }]
    const draft = { type: 'flex', targetHours: 4, blockSize: 1.5, dailyLimit: '', load: 'heavy', allowedDays: [5, 1, 3], windows: [] }
    const out = S.applySchedDraft(skills, 'x', draft)
    expect(out[0].sched).toMatchObject({ type: 'flex', targetHours: 4, blockSize: 1.5, allowedDays: [1, 3, 5] })
    expect(out[0].sched.dailyLimit).toBeUndefined()
    expect(out[0].load).toBe('heavy')
  })

  it('applySchedDraft: dailyLimit zachowany gdy podany', () => {
    const skills = [{ id: 'x', sched: { type: 'flex' } }]
    const out = S.applySchedDraft(skills, 'x', { type: 'flex', targetHours: 2, blockSize: 1, dailyLimit: '2', load: 'light', allowedDays: [0], windows: [] })
    expect(out[0].sched.dailyLimit).toBe(2)
  })

  it('applySchedDraft (fixed): zapisuje sloty, usuwa windows', () => {
    const skills = [{ id: 'x', sched: { type: 'flex', windows: [{ from: '1', to: '2' }] } }]
    const out = S.applySchedDraft(skills, 'x', { type: 'fixed', slots: [{ day: 2, from: '18:00', to: '19:00' }], load: 'light', allowedDays: [], windows: [] })
    expect(out[0].sched.type).toBe('fixed')
    expect(out[0].sched.slots).toEqual([{ day: 2, from: '18:00', to: '19:00' }])
    expect(out[0].sched.windows).toBeUndefined()
  })

  it('materializuje SKILLS gdy store pusty', () => {
    const target = SKILLS.find((s) => s.sched && s.sched.type === 'flex')
    const out = S.applySchedDraft([], target.id, { type: 'flex', targetHours: 99, blockSize: 1, dailyLimit: '', load: 'light', allowedDays: [0], windows: [] })
    expect(out.length).toBe(SKILLS.length)
    expect(out.find((s) => s.id === target.id).sched.targetHours).toBe(99)
  })

  it('resetSchedForSkill przywraca domyślny sched i wykrywa modyfikację', () => {
    const target = SKILLS.find((s) => s.sched && s.sched.type === 'flex')
    const modified = S.applySchedDraft([], target.id, { type: 'flex', targetHours: 99, blockSize: 1, dailyLimit: '', load: 'heavy', allowedDays: [0], windows: [] })
    expect(S.isSchedModified(modified, target.id)).toBe(true)
    const reset = S.resetSchedForSkill(modified, target.id)
    expect(reset.find((s) => s.id === target.id).sched.targetHours).toBe(target.sched.targetHours)
    expect(S.isSchedModified(reset, target.id)).toBe(false)
  })

  it('setCatNote ustawia i czyści', () => {
    expect(S.setCatNote({}, 'x', 'Hiszpański')).toEqual({ x: 'Hiszpański' })
    expect(S.setCatNote({ x: 'a' }, 'x', ' ')).toEqual({})
  })
})
