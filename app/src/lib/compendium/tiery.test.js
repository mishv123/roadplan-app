import { describe, it, expect } from 'vitest'
import { COMPENDIUM } from '../compendium.js'
import { sekcjeSciagi } from './sciagaShape.js'

describe('tiery Python', () => {
  it('cztery poziomy, każde pojęcie w dokładnie jednym, target istnieje', () => {
    const PY = COMPENDIUM.python
    expect(PY.tiery).toHaveLength(4)
    const sekcje = new Set(sekcjeSciagi(PY).map((s) => s.id))
    const widziane = []
    PY.tiery.forEach((t, i) => {
      expect(t.id).toBe(`t${i}`)
      expect(t.label).toBeTruthy()
      expect(t.pozycje.length).toBeGreaterThan(0)
      for (const id of t.pozycje) {
        expect(sekcje.has(id), `tier ${t.id} → ${id}`).toBe(true)
        expect(widziane, id).not.toContain(id)
        widziane.push(id)
      }
    })
    expect(widziane.length).toBe(sekcje.size)
  })
})
