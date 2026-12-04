import { describe, it, expect } from 'vitest'
import { COMPENDIUM } from '../compendium.js'
import { atomyZ, atomyRozdzialu, rozdzialyZTrescia, kluczAtomu } from './karty.js'
import { CONTAINS, zbierzKarty } from './contains.js'

describe('kluczAtomu', () => {
  it('scala spacje i zostawia polskie znaki', () => {
    expect(kluczAtomu('przestrzeń nazw')).toBe('przestrzeń-nazw')
    expect(kluczAtomu('moduł i pakiet')).toBe('moduł-i-pakiet')
  })
})

describe('atomyZ', () => {
  it.each(Object.keys(COMPENDIUM).filter((c) => !COMPENDIUM[c].szkielet))('%s — każdy atom ma id i rozdział', (cat) => {
    const atomy = atomyZ(COMPENDIUM[cat], cat)
    expect(atomy.length).toBeGreaterThan(10)
    for (const a of atomy) {
      expect(a.id).toMatch(new RegExp(`^${cat}:`))
      expect(a.haslo).toBeTruthy()
      expect(['terminy', 'skladnia', 'praktyka', 'pulapki', 'fiszki', 'zobacz']).toContain(a.rozdzial)
    }
  })

  it('Python: ściąga → artykuły, 10 fiszek, 5 viz, zero sedna i pułapek', () => {
    const atomy = atomyZ(COMPENDIUM.python, 'python')
    expect(atomyRozdzialu(atomy, 'terminy')).toHaveLength(12)
    expect(atomyRozdzialu(atomy, 'skladnia')).toHaveLength(12)
    expect(atomyRozdzialu(atomy, 'praktyka')).toHaveLength(8)
    expect(atomyRozdzialu(atomy, 'fiszki')).toHaveLength(10)
    expect(atomyRozdzialu(atomy, 'zobacz')).toHaveLength(5)
    expect(atomyRozdzialu(atomy, 'pulapki')).toHaveLength(0)
    expect(atomyRozdzialu(atomy, 'sedno')).toHaveLength(0)
    expect(atomyRozdzialu(atomy, 'terminy')[0].artykul.haslo).toBe('zmienna')
  })

  it('SQL: atom składni niesie kod, atom pułapki niesie nieRob', () => {
    const atomy = atomyZ(COMPENDIUM.sql, 'sql')
    const kod = atomyRozdzialu(atomy, 'skladnia')[0]
    expect(kod.skladnia).toBeTruthy()
    const pulapka = atomyRozdzialu(atomy, 'pulapki')[0]
    expect(pulapka.nieRob).toBe(COMPENDIUM.sql.traps[0].think)
    expect(pulapka.zrob).toBe(COMPENDIUM.sql.traps[0].real)
  })

  it('rozdziały z treścią zawsze mają mapę na początku', () => {
    const atomy = atomyZ(COMPENDIUM.python, 'python')
    const r = rozdzialyZTrescia(atomy)
    expect(r[0].id).toBe('mapa')
    expect(r.map((x) => x.id)).toContain('skladnia')
  })
})

describe('szkielet', () => {
  it('devtools nie ma atomów treści — tylko mapa i źródła', () => {
    const atomy = atomyZ(COMPENDIUM.devtools, 'devtools')
    expect(atomy).toEqual([])
    expect(rozdzialyZTrescia(atomy).map((r) => r.id)).toEqual(['mapa', 'zrodla'])
  })
})

describe('contains', () => {
  it.each(Object.keys(CONTAINS))('%s — każda krawędź wskazuje istniejący atom', (cat) => {
    const ids = new Set(atomyZ(COMPENDIUM[cat], cat).map((a) => a.id))
    const karty = zbierzKarty(CONTAINS[cat])
    expect(karty.length).toBeGreaterThan(3)
    for (const id of karty) {
      expect(ids.has(id), id).toBe(true)
    }
  })
})
