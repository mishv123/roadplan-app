import { describe, it, expect } from 'vitest'
import { solarCalc, fmtDayLen, smoothPath, dayProgress, skyPhase, nightProgress } from './solar.js'

describe('solar — gradient dnia', () => {
  it('przesilenie letnie w punkcie demo: długi dzień, wschód nad ranem, zachód wieczorem', () => {
    const a = solarCalc(new Date(2026, 5, 21))
    expect(a.dayMinutes).toBeGreaterThan(970)
    expect(a.dayMinutes).toBeLessThan(1005)
    expect(a.rise).toMatch(/^04:/)
    expect(a.set).toMatch(/^21:/)
  })

  it('przesilenie zimowe: krótki dzień, brak trybu polarnego na 52°N', () => {
    const a = solarCalc(new Date(2026, 11, 21))
    expect(a.dayMinutes).toBeGreaterThan(460)
    expect(a.dayMinutes).toBeLessThan(500)
    expect(a.polar).toBeUndefined()
  })

  it('dayProgress: przed wschodem 0, po zachodzie 1, w południe środek dnia', () => {
    const day = new Date(2026, 5, 21)
    const astro = solarCalc(day)
    expect(dayProgress(new Date(2026, 5, 21, 3, 0, 0), astro)).toBe(0)
    expect(dayProgress(new Date(2026, 5, 21, 23, 0, 0), astro)).toBe(1)
    const noon = dayProgress(new Date(2026, 5, 21, 12, 0, 0), astro)
    expect(noon).toBeGreaterThan(0.3)
    expect(noon).toBeLessThan(0.7)
    expect(dayProgress(day, { rise: '--:--', set: '--:--' })).toBeNull()
  })

  it('skyPhase: dzień między wschodem a zachodem, noc poza', () => {
    const astro = solarCalc(new Date(2026, 5, 21))
    expect(skyPhase(new Date(2026, 5, 21, 12, 0, 0), astro)).toBe('day')
    expect(skyPhase(new Date(2026, 5, 21, 3, 0, 0), astro)).toBe('night')
    expect(skyPhase(new Date(2026, 5, 21, 23, 0, 0), astro)).toBe('night')
    expect(skyPhase(new Date(2026, 5, 21), { rise: '--:--', set: '--:--' })).toBeNull()
  })

  it('nightProgress: 0 w dzień, po zachodzie >0, przed wschodem bliżej 1', () => {
    const astro = solarCalc(new Date(2026, 5, 21))
    expect(nightProgress(new Date(2026, 5, 21, 12, 0, 0), astro)).toBe(0)
    const afterSet = nightProgress(new Date(2026, 5, 21, 23, 0, 0), astro)
    expect(afterSet).toBeGreaterThan(0)
    expect(afterSet).toBeLessThan(0.5)
    const beforeRise = nightProgress(new Date(2026, 5, 21, 3, 0, 0), astro)
    expect(beforeRise).toBeGreaterThan(0.5)
    expect(beforeRise).toBeLessThan(1)
  })

  it('fmtDayLen formatuje minuty', () => {
    expect(fmtDayLen(980)).toBe('16h 20m')
    expect(fmtDayLen(60)).toBe('1h 00m')
  })

  it('smoothPath buduje krzywą béziera przez punkty', () => {
    const d = smoothPath([{ x: 0.5, y: 10 }, { x: 1.5, y: 20 }, { x: 2.5, y: 15 }])
    expect(d).toMatch(/^M 0\.5 10\.0/)
    expect((d.match(/C /g) || []).length).toBe(2)
    expect(smoothPath([{ x: 0, y: 0 }])).toBe('')
  })
})
