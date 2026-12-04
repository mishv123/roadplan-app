import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Join, { zlacz } from './Join.jsx'

const wiersze = (c) => [...c.querySelectorAll('.join-wynik tbody tr')]
const nulle = (c) => c.querySelectorAll('.join-wynik .join-null').length

describe('złączenie — logika', () => {
  it('INNER pomija wiersze bez pary po obu stronach', () => {
    const r = zlacz('inner')
    expect(r.every((w) => w.lewa !== null && w.prawa !== null)).toBe(true)
    expect(r.some((w) => w.k === 'C')).toBe(false)
    expect(r.some((w) => w.k === 'D')).toBe(false)
  })

  it('złączenie rozmnaża, nie paruje — klucz z dwoma dopasowaniami daje dwa wiersze', () => {
    const b = zlacz('inner').filter((w) => w.k === 'B')
    expect(b.length).toBe(2)
    expect(b.map((w) => w.prawa).sort()).toEqual(['kaszubskie', 'pomorskie'])
  })

  it('LEFT gwarantuje wiersz dla każdego wiersza lewej tabeli', () => {
    const r = zlacz('left')
    for (const k of ['A', 'B', 'C']) {
      expect(r.some((w) => w.k === k), k).toBe(true)
    }
    // Brak dopasowania daje pustkę w kolumnie prawej tabeli, nie lewej.
    const c = r.find((w) => w.k === 'C')
    expect(c.lewa).toBe('Zakopane')
    expect(c.prawa).toBeNull()
  })

  it('RIGHT jest lustrzanym odbiciem — pustka pojawia się po drugiej stronie', () => {
    const d = zlacz('right').find((w) => w.k === 'D')
    expect(d.lewa).toBeNull()
    expect(d.prawa).toBe('lubuskie')
    expect(zlacz('right').some((w) => w.k === 'C')).toBe(false)
  })

  it('FULL dosypuje braki z obu stron', () => {
    const r = zlacz('full')
    expect(r.find((w) => w.k === 'C').prawa).toBeNull()
    expect(r.find((w) => w.k === 'D').lewa).toBeNull()
    expect(r.length).toBe(zlacz('inner').length + 2)
  })

  it('każdy wariant zawiera złączenie wewnętrzne w całości', () => {
    const inner = zlacz('inner')
    for (const typ of ['left', 'right', 'full']) {
      const r = zlacz(typ)
      for (const w of inner) {
        expect(r.some((x) => x.k === w.k && x.lewa === w.lewa && x.prawa === w.prawa), typ).toBe(true)
      }
    }
  })
})

describe('złączenie — interakcja', () => {
  it('przełącznik zmienia liczbę wierszy i pustek', async () => {
    const { container } = render(<Join />)
    expect(wiersze(container).length).toBe(3)
    expect(nulle(container)).toBe(0)

    await userEvent.click(screen.getByRole('button', { name: 'LEFT' }))
    expect(wiersze(container).length).toBe(4)
    expect(nulle(container)).toBe(1)

    await userEvent.click(screen.getByRole('button', { name: 'FULL' }))
    expect(wiersze(container).length).toBe(5)
    expect(nulle(container)).toBe(2)
  })

  it('zapytanie w nagłówku odpowiada wybranemu typowi', async () => {
    render(<Join />)
    await userEvent.click(screen.getByRole('button', { name: 'RIGHT' }))
    expect(screen.getByText(/RIGHT JOIN wojewodztwa/)).toBeInTheDocument()
  })

  it('pustki są oznaczone słowem NULL, nie pustą komórką', async () => {
    const { container } = render(<Join />)
    await userEvent.click(screen.getByRole('button', { name: 'LEFT' }))
    const puste = container.querySelector('.join-wynik .join-null')
    expect(puste.textContent).toBe('NULL')
  })
})
