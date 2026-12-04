import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Vitest startuje z katalogu app/ — arkusze czytamy z dysku, bo sprawdzamy ich treść, nie render.
const wczytaj = (plik) => readFileSync(resolve(process.cwd(), 'src/styles', plik), 'utf8')
const tokens = wczytaj('tokens.css')
const base = wczytaj('base.css')

const wartosc = (nazwa) => tokens.match(new RegExp(`${nazwa}:\\s*(#[0-9a-fA-F]{3,8})`))?.[1]

describe('akcenty semantyczne', () => {
  const akcenty = ['--acc-term', '--acc-code', '--acc-warn', '--acc-key']

  it('wszystkie cztery istnieją', () => {
    for (const a of akcenty) expect(wartosc(a), a).toBeTruthy()
  })

  it('żaden nie jest zwykłym tekstem ani szarością tokenów', () => {
    const szarosci = [wartosc('--text'), wartosc('--text-dim'), wartosc('--text-faint')]
    for (const a of akcenty) expect(szarosci).not.toContain(wartosc(a))
  })

  it('każdy jest chromatyczny — kanały RGB się różnią', () => {
    for (const a of akcenty) {
      const hex = wartosc(a).slice(1)
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
      expect(Math.max(r, g, b) - Math.min(r, g, b), `${a} jest szary`).toBeGreaterThan(30)
    }
  })

  it('cztery akcenty są od siebie różne', () => {
    const wartosci = akcenty.map(wartosc)
    expect(new Set(wartosci).size).toBe(4)
  })
})

describe('kompendium-książka', () => {
  it('komp-book ma overflow hidden — wykład nie scrolluje', () => {
    const komp = readFileSync(resolve(process.cwd(), 'src/views/stack/komp/komp.css'), 'utf8')
    expect(komp).toMatch(/\.komp-book\s*\{[^}]*overflow:\s*hidden/s)
  })
})

describe('ruch', () => {
  it('base.css respektuje prefers-reduced-motion', () => {
    expect(base).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/)
    expect(base).toMatch(/animation-duration:\s*0\.01ms\s*!important/)
    expect(base).toMatch(/transition-duration:\s*0\.01ms\s*!important/)
  })
})
