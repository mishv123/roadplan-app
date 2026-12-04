import { describe, it, expect } from 'vitest'
import { COMPENDIUM, compendiumOf, hasCompendium, wszystkieZrodla } from '../compendium.js'
import { DEVTOOLS } from './devtools.js'
import { jestSciaga, sekcjeSciagi } from './sciagaShape.js'
import { atomyZ, rozdzialyZTrescia } from './karty.js'

// Szkielet DevTools: Git, wiersz poleceń, Docker i CI nie mają jeszcze treści
// ani cytowań. Te testy padają, gdy ktoś dopisze treść bez źródeł
// albo zarejestruje kategorię bez flagi szkieletu.
describe('DevTools — szkielet bez korpusu', () => {
  it('jest oznaczony jako szkielet i mówi to wprost w leadzie', () => {
    expect(DEVTOOLS.szkielet).toBe(true)
    expect(DEVTOOLS.lead).toMatch(/szkielet/i)
    expect(DEVTOOLS.lead).toMatch(/nie mają jeszcze treści/)
    expect(DEVTOOLS.leadZrodla).toBeUndefined()
  })

  it('nie niesie ani jednego pola zrodla — zero ryzyka fałszywego cytatu', () => {
    expect(wszystkieZrodla(DEVTOOLS)).toEqual([])
    expect(sekcjeSciagi(DEVTOOLS)).toEqual([])
    expect(DEVTOOLS.eli5).toBeUndefined()
  })

  it('ma strukturę ściągi: puste sekcje i cztery tiery-zapowiedzi t0–t3', () => {
    expect(jestSciaga(DEVTOOLS)).toBe(true)
    expect(DEVTOOLS.terminy).toEqual([])
    expect(DEVTOOLS.skladnia).toEqual([])
    expect(DEVTOOLS.praktyka).toEqual([])
    expect(DEVTOOLS.tiery).toHaveLength(4)
    const widziane = []
    DEVTOOLS.tiery.forEach((t, i) => {
      expect(t.id).toBe('t' + i)
      expect(t.label).toBeTruthy()
      expect(t.pozycje.length).toBeGreaterThan(0)
      for (const id of t.pozycje) {
        expect(id).toMatch(/^[a-z0-9-ąęłńóśźż]+$/u)
        expect(widziane).not.toContain(id)
        widziane.push(id)
      }
    })
  })

  it('jest zarejestrowany: wejścia z Teraz i Ścieżki go widzą', () => {
    expect(Object.keys(COMPENDIUM)).toContain('devtools')
    expect(hasCompendium('devtools')).toBe(true)
    expect(compendiumOf('devtools')).toBe(DEVTOOLS)
  })

  it('rozkłada się na samą mapę i źródła — zero atomów treści', () => {
    const atomy = atomyZ(DEVTOOLS, 'devtools')
    expect(atomy).toEqual([])
    expect(rozdzialyZTrescia(atomy).map((r) => r.id)).toEqual(['mapa', 'zrodla'])
  })
})
