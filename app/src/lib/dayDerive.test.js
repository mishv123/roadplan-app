import { describe, it, expect } from 'vitest'
import {
  isSunday,
  formatDatePl,
  todayLines,
  cialoDefaultLine,
  DEMO_LINE,
} from './dayDerive.js'

describe('dayDerive', () => {
  it('isSunday tylko w niedzielę', () => {
    expect(isSunday(new Date(2026, 7, 23))).toBe(true)
    expect(isSunday(new Date(2026, 7, 24))).toBe(false)
  })

  it('formatDatePl po polsku', () => {
    expect(formatDatePl(new Date(2026, 7, 24))).toBe('Poniedziałek, 24 sierpnia')
  })

  it('todayLines: puste rytm → zadanie demo + puste balans + ciało', () => {
    const lines = todayLines({}, 'Sesja A. Przysiad z hantlem, 3×8–12.')
    expect(lines[0].text).toBe(DEMO_LINE)
    expect(lines[1].empty).toBe(true)
    expect(lines[2].text).toMatch(/Sesja A/)
  })

  it('todayLines: rytm nadpisuje defaulty', () => {
    const lines = todayLines({ stack: 'QGIS', balans: 'spacer', cialo: 'Sesja B' })
    expect(lines[0].text).toBe('QGIS')
    expect(lines[1].empty).toBe(false)
    expect(lines[2].text).toBe('Sesja B')
  })

  it('cialoDefaultLine składa plan i dawkę', () => {
    expect(cialoDefaultLine('A', { n: 'Przysiad z hantlem', dose: '3×8–12' })).toBe(
      'Sesja A. Przysiad z hantlem, 3×8–12.',
    )
  })
})
