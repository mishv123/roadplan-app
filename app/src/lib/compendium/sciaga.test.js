import { describe, it, expect } from 'vitest'
import { COMPENDIUM } from '../compendium.js'
import { TWIERDZENIA } from './zrodla.js'
import { POLA_OBOWIAZKOWE, jestSciaga, sekcjeSciagi } from './sciagaShape.js'

const PY = COMPENDIUM.python

describe('ściąga Python — gęstość i kształt', () => {
  it('Python jest ściągą, SQL i GIS jeszcze nie', () => {
    expect(jestSciaga(PY)).toBe(true)
    expect(jestSciaga(COMPENDIUM.sql)).toBe(false)
    expect(jestSciaga(COMPENDIUM.gis)).toBe(false)
  })

  it('trzyma 12 / 12 / 8', () => {
    expect(PY.terminy).toHaveLength(12)
    expect(PY.skladnia).toHaveLength(12)
    expect(PY.praktyka).toHaveLength(8)
  })

  it('każda sekcja ma obowiązkowe pola; pytanie jest po rozwinięciu i przed źródłami', () => {
    for (const s of sekcjeSciagi(PY)) {
      for (const pole of POLA_OBOWIAZKOWE) {
        expect(s[pole], `${s.id}.${pole}`).toBeTruthy()
      }
      expect(s.przyklad.kod).toBeTruthy()
      expect(s.przyklad.wynik).toBeTruthy()
      expect(s.przyklad.coSieDzieje).toBeTruthy()
      const klucze = Object.keys(s)
      expect(klucze.indexOf('pytanie')).toBeGreaterThan(klucze.indexOf('rozwiniecie'))
      expect(klucze.indexOf('pytanie')).toBeLessThan(klucze.indexOf('zrodla'))
    }
  })

  it('identyfikatory są unikalne i stabilne', () => {
    const ids = sekcjeSciagi(PY).map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9-]+$/)
    }
  })

  it('pola cytujące niosą identyfikatory istniejące w twierdzeniach', () => {
    for (const s of sekcjeSciagi(PY)) {
      expect(s.zrodla.length, s.id).toBeGreaterThan(0)
      for (const id of s.zrodla) {
        expect(TWIERDZENIA[id], `${s.id} → ${id}`).toBeTruthy()
      }
    }
  })

  it('dokładnie dziesięć sond na fiszki', () => {
    const sondy = sekcjeSciagi(PY).filter((s) => s.fiszka === true)
    expect(sondy).toHaveLength(10)
  })

  it('nie ma legacy glossary/eighty/patterns/traps/socratic', () => {
    for (const pole of ['glossary', 'eighty', 'patterns', 'traps', 'socratic']) {
      expect(PY[pole], pole).toBeUndefined()
    }
  })
})
