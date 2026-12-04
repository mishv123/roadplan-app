import { describe, it, expect } from 'vitest'
import { COMPENDIUM } from '../compendium.js'
import { sekcjeSciagi } from './sciagaShape.js'

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Całe hasło jako wyraz / fraza, nie podstring („typ" ≠ „typowy"). */
function zawieraHaslo(tekst, haslo) {
  const re = new RegExp(`(^|[^\\p{L}0-9])${escapeRe(haslo)}([^\\p{L}0-9]|$)`, 'iu')
  return re.test(tekst)
}

describe('żargon — hasło dopiero po wprowadzeniu', () => {
  it('jednymZdaniem nie używa hasła z późniejszej sekcji', () => {
    const sekcje = sekcjeSciagi(COMPENDIUM.python)
    for (let i = 0; i < sekcje.length; i++) {
      const tekst = sekcje[i].jednymZdaniem
      for (let j = i + 1; j < sekcje.length; j++) {
        expect(
          zawieraHaslo(tekst, sekcje[j].haslo),
          `${sekcje[i].id} „${tekst}" zawiera późniejsze hasło „${sekcje[j].haslo}"`,
        ).toBe(false)
      }
    }
  })
})
