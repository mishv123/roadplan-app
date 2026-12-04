import { describe, it, expect } from 'vitest'
import { todayKey, avg7, weightSeries, postureHistory, nextPlan, hoursSinceStrength, warn48h } from './bodyDerive.js'

describe('bodyDerive', () => {
  it('todayKey formatuje datę lokalnie', () => {
    expect(todayKey(new Date(2026, 6, 6))).toBe('2026-07-06')
  })

  it('avg7 liczy średnią z okna 7 dni i pomija dni bez wpisu', () => {
    const log = [
      { d: '2026-07-01', kg: 73.4 }, { d: '2026-07-03', kg: 73.0 }, { d: '2026-07-06', kg: 72.9 },
      { d: '2026-06-20', kg: 74.5 }, // poza oknem
    ]
    expect(avg7(log, '2026-07-06')).toBeCloseTo(73.1, 1)
    expect(avg7([], '2026-07-06')).toBeNull()
  })

  it('weightSeries sortuje i dokleja avg', () => {
    const s = weightSeries([{ d: '2026-07-03', kg: 73 }, { d: '2026-07-01', kg: 74 }])
    expect(s.map((x) => x.d)).toEqual(['2026-07-01', '2026-07-03'])
    expect(s[1].avg).toBeCloseTo(73.5, 1)
  })

  it('postureHistory: n dni rosnąco, licznik slotów, przerwa nie zeruje wstecz', () => {
    const days = {
      '2026-07-04': { m: true, s: true, e: true },
      '2026-07-05': {}, // przerwa
      '2026-07-06': { m: true },
    }
    const h = postureHistory(days, '2026-07-06', 3)
    expect(h.map((x) => x.d)).toEqual(['2026-07-04', '2026-07-05', '2026-07-06'])
    expect(h.map((x) => x.done)).toEqual([3, 0, 1])
    // przerwa 05 nie skasowała 04 — historia, nie licznik serii
    expect(h[0].done).toBe(3)
    expect(postureHistory({}, '2026-07-06', 2).map((x) => x.done)).toEqual([0, 0])
    expect(postureHistory(undefined, '2026-07-06', 1)).toHaveLength(1)
  })

  it('legacy nextPlan zachowuje rotację PPL dla dawnych wpisów', () => {
    expect(nextPlan([])).toBe('push-a')
    expect(nextPlan([{ d: '2026-07-01', plan: 'push-a' }])).toBe('pull-a')
    expect(nextPlan([{ d: '2026-07-01', plan: 'push-a' }, { d: '2026-07-03', plan: 'pull-a' }])).toBe('legs-a')
  })

  it('warn48h ostrzega poniżej 48 h od ostatniej siłowej', () => {
    const sessions = [{ d: '2026-07-05', plan: 'A' }]
    expect(warn48h(sessions, new Date(2026, 6, 6, 12))).toBe(true) // 24 h
    expect(warn48h(sessions, new Date(2026, 6, 8, 13))).toBe(false) // 73 h
    expect(hoursSinceStrength([], new Date())).toBeNull()
    expect(warn48h([], new Date())).toBe(false)
  })
})
