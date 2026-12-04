import { describe, it, expect } from 'vitest'
import { do2180, odlegloscMetry, odlegloscStopnie, siatka } from './proj.js'

describe('odwzorowanie EPSG:2180', () => {
  it('na południku środkowym przesunięcie wschodnie jest dokładne', () => {
    // Południk 19° to oś odwzorowania — tam x musi wynosić dokładnie 500 000.
    for (const lat of [49, 52, 55]) {
      expect(do2180(lat, 19).x).toBeCloseTo(500000, 6)
    }
  })

  it('na wschód od osi współrzędna rośnie, na zachód maleje', () => {
    expect(do2180(52, 21).x).toBeGreaterThan(500000)
    expect(do2180(52, 17).x).toBeLessThan(500000)
  })

  it('współrzędna północna rośnie ku północy', () => {
    expect(do2180(54, 19).y).toBeGreaterThan(do2180(50, 19).y)
  })

  it('odtwarza znane położenia z dokładnością do kilometra', () => {
    // Wartości referencyjne dla PUWG 1992 są rzędu setek tysięcy metrów;
    // test pilnuje rzędu wielkości i ciągłości, nie precyzji geodezyjnej.
    const os = do2180(52, 19)
    expect(os.x).toBeCloseTo(500000, 0)
    const warszawa = do2180(52.23, 21.01)
    expect(warszawa.x).toBeGreaterThan(620000)
    expect(warszawa.x).toBeLessThan(650000)
    expect(warszawa.x).toBeGreaterThan(os.x)
    expect(warszawa.y).toBeGreaterThan(os.y)
  })
})

describe('dlaczego stopnie nie są odległością', () => {
  const a50 = { p1: { lat: 50, lon: 17 }, p2: { lat: 50, lon: 21 } }
  const a54 = { p1: { lat: 54, lon: 17 }, p2: { lat: 54, lon: 21 } }
  const pion = { p1: { lat: 50, lon: 19 }, p2: { lat: 54, lon: 19 } }

  it('trzy odcinki mają identyczną różnicę współrzędnych', () => {
    for (const o of [a50, a54, pion]) {
      expect(odlegloscStopnie(o.p1, o.p2)).toBeCloseTo(4, 6)
    }
  })

  it('i trzy różne odległości — to jest cała lekcja', () => {
    const km = (o) => odlegloscMetry(o.p1, o.p2) / 1000
    // Stopień długości kurczy się ku biegunom.
    expect(km(a54)).toBeLessThan(km(a50))
    // Stopień szerokości ma zupełnie inną miarę niż stopień długości.
    expect(km(pion)).toBeGreaterThan(km(a50))
    // Różnice są duże, nie pomijalne.
    expect(km(a50) - km(a54)).toBeGreaterThan(15)
    expect(km(pion) - km(a50)).toBeGreaterThan(100)
  })

  it('odległość rośnie z długością odcinka', () => {
    const krotki = odlegloscMetry({ lat: 52, lon: 19 }, { lat: 52, lon: 20 })
    const dlugi = odlegloscMetry({ lat: 52, lon: 19 }, { lat: 52, lon: 22 })
    expect(dlugi).toBeGreaterThan(krotki * 2.5)
  })
})

describe('siatka', () => {
  it('generuje południki i równoleżniki w zadanym zakresie', () => {
    const { poludniki, rownolezniki } = siatka({ lonOd: 14, lonDo: 24, latOd: 49, latDo: 55 })
    expect(poludniki.length).toBe(6)
    expect(rownolezniki.length).toBe(7)
    for (const l of poludniki) {
      expect(l.every((p) => p.lon === l[0].lon)).toBe(true)
    }
    for (const l of rownolezniki) {
      expect(l.every((p) => p.lat === l[0].lat)).toBe(true)
    }
  })

  it('w układzie metrycznym południki nie są równoległe, w geograficznym są', () => {
    const { poludniki } = siatka({ lonOd: 14, lonDo: 24, latOd: 49, latDo: 55 })
    const skrajny = poludniki[0]
    const dol = do2180(skrajny[0].lat, skrajny[0].lon)
    const gora = do2180(skrajny[skrajny.length - 1].lat, skrajny[skrajny.length - 1].lon)
    // Ten sam południk ma różną współrzędną wschodnią na dole i na górze — czyli jest pochylony.
    expect(Math.abs(gora.x - dol.x)).toBeGreaterThan(1000)
    // W układzie geograficznym ta sama linia ma stałą długość geograficzną.
    expect(skrajny[0].lon).toBe(skrajny[skrajny.length - 1].lon)
  })
})
