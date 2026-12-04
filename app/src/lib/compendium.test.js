import { describe, it, expect } from 'vitest'
import { COMPENDIUM, TWIERDZENIA, ZRODLA, wszystkieZrodla, zrodlaDla } from './compendium.js'

const KATEGORIE = Object.entries(COMPENDIUM)

// Frazy, które nie niosą informacji. Research je wyklucza z definicji:
// zdanie, którego nie da się zacytować ani obronić jako metafory, nie ma prawa istnieć.
const WYPELNIACZE = [
  'w dzisiejszym świecie',
  'w dobie',
  'potężne narzędzie',
  'nie da się ukryć',
  'warto zaznaczyć',
  'nieocenion',
  'rewolucj',
  'game changer',
]

function calyTekst(k) {
  const czesci = [k.lead, k.notThis, k.edge]
  const wiz = Array.isArray(k.eli5) ? k.eli5 : k.eli5 ? [k.eli5] : []
  for (const e of wiz) czesci.push(e.title, e.caption)
  for (const g of k.glossary || []) czesci.push(g.term, g.def, g.hook)
  for (const e of k.eighty || []) czesci.push(e.thing, e.why)
  for (const p of k.patterns || []) czesci.push(p.name, p.fails, ...(p.steps || []))
  for (const s of k.socratic || []) czesci.push(s.q, s.hint, s.a)
  for (const t of k.traps || []) czesci.push(t.think, t.real, t.why)
  for (const s of [...(k.terminy || []), ...(k.skladnia || []), ...(k.praktyka || [])]) {
    czesci.push(
      s.haslo,
      s.jednymZdaniem,
      s.rozwiniecie,
      s.skladnia,
      s.dlaczegoTak,
      s.pulapka,
      s.pytanie,
      s.przyklad?.kod,
      s.przyklad?.wynik,
      s.przyklad?.coSieDzieje,
    )
  }
  return czesci.filter(Boolean).join('\n')
}

describe('kontrakt cytowania', () => {
  it.each(KATEGORIE)('%s — każdy identyfikator istnieje w korpusie', (_id, k) => {
    const brakujace = wszystkieZrodla(k).filter((id) => !TWIERDZENIA[id])
    expect(brakujace).toEqual([])
  })

  it.each(KATEGORIE)('%s — każde twierdzenie ma niepuste źródło', (_id, k) => {
    for (const id of wszystkieZrodla(k)) {
      expect(TWIERDZENIA[id].zrodla.length, `${id} bez źródła`).toBeGreaterThan(0)
    }
  })

  it.each(KATEGORIE)('%s — bloki twierdzące niosą identyfikatory', (_id, k) => {
    for (const pole of ['glossary', 'eighty', 'patterns', 'socratic', 'traps', 'terminy', 'skladnia', 'praktyka']) {
      for (const wpis of k[pole] || []) {
        const etykieta = wpis.term || wpis.thing || wpis.name || wpis.think || wpis.q || wpis.haslo
        expect(wpis.zrodla?.length, `${pole}: ${etykieta?.slice(0, 40)}`).toBeGreaterThan(0)
      }
    }
  })

  it.each(KATEGORIE)('%s — każde źródło ma adres i klasę', (_id, k) => {
    for (const z of zrodlaDla(wszystkieZrodla(k))) {
      expect(z.url, z.id).toMatch(/^https?:\/\//)
      expect(z.klasa, z.id).toBeTruthy()
    }
  })

  it('żadne twierdzenie w korpusie nie ma samodzielnej klasy C', () => {
    const zle = Object.entries(TWIERDZENIA).filter(([, t]) => t.klasa === 'C')
    expect(zle.map(([id]) => id)).toEqual([])
  })

  it('rejestr pokrywa cały korpus', () => {
    expect(Object.keys(TWIERDZENIA).length).toBeGreaterThan(150)
    expect(Object.keys(ZRODLA).length).toBeGreaterThan(50)
  })
})

describe('higiena treści', () => {
  it.each(KATEGORIE)('%s — bez fraz-wypełniaczy', (_id, k) => {
    const tekst = calyTekst(k).toLowerCase()
    const znalezione = WYPELNIACZE.filter((f) => tekst.includes(f))
    expect(znalezione).toEqual([])
  })

  it.each(KATEGORIE)('%s — bez mechaniki nagradzania', (_id, k) => {
    const tekst = calyTekst(k).toLowerCase()
    // „punktów" celowo nie ma na liście — łapało „między punktami" z geometrii.
    for (const zakazane of ['seria', 'z rzędu', 'punktacj', 'punkty za', 'gratulacje', 'brawo', 'odznak', 'zdobyw']) {
      expect(tekst, zakazane).not.toContain(zakazane)
    }
  })

  it.each(KATEGORIE)('%s — każdy schemat ma granicę stosowalności', (_id, k) => {
    for (const p of k.patterns || []) {
      expect(p.fails, p.name).toBeTruthy()
      expect(p.steps.length, p.name).toBeGreaterThan(1)
    }
  })

  it.each(KATEGORIE)('%s — odpowiedź niesie więcej niż pytanie', (_id, k) => {
    for (const s of k.socratic || []) {
      expect(s.a.length, s.q.slice(0, 40)).toBeGreaterThan(s.q.length)
    }
  })

  it.each(KATEGORIE)('%s — zaczepy pamięciowe są autorskie, nie cytowane', (_id, k) => {
    // Hook to metafora. Ma prawo nie mieć źródła — ale definicja obok musi je mieć.
    for (const g of k.glossary || []) {
      expect(g.def, g.term).toBeTruthy()
      expect(g.zrodla?.length, g.term).toBeGreaterThan(0)
    }
  })
})

describe('zakres', () => {
  it('trzy kategorie mają kompendium, reszta nie', () => {
    expect(Object.keys(COMPENDIUM).sort()).toEqual(['devtools', 'gis', 'python', 'sql'])
  })

  it.each(['sql', 'gis'])('%s — komplet bloków kart', (id) => {
    const k = COMPENDIUM[id]
    expect(k.lead).toBeTruthy()
    expect(k.notThis).toBeTruthy()
    expect(k.edge).toBeTruthy()
    expect(k.glossary.length).toBeGreaterThanOrEqual(8)
    expect(k.eighty.length).toBeGreaterThanOrEqual(8)
    expect(k.patterns.length).toBeGreaterThanOrEqual(3)
    expect(k.socratic.length).toBeGreaterThanOrEqual(5)
    expect(k.traps.length).toBeGreaterThanOrEqual(6)
    expect(k.eli5.kind).toBeTruthy()
  })

  it('python — komplet ściągi', () => {
    const k = COMPENDIUM.python
    expect(k.lead).toBeTruthy()
    expect(k.terminy).toHaveLength(12)
    expect(k.skladnia).toHaveLength(12)
    expect(k.praktyka).toHaveLength(8)
    expect(k.eli5).toHaveLength(5)
  })

  it('szkielet devtools nie ma eli5 ani wpisów', () => {
    const k = COMPENDIUM.devtools
    expect(k.szkielet).toBe(true)
    expect(k.eli5).toBeUndefined()
  })

  it('każda kategoria z treścią ma własną wizualizację', () => {
    const zTrescia = KATEGORIE.filter(([, k]) => !k.szkielet)
    const rodzaje = zTrescia.map(([, k]) => (Array.isArray(k.eli5) ? k.eli5[0].kind : k.eli5.kind))
    expect(new Set(rodzaje).size).toBe(3)
  })
})
