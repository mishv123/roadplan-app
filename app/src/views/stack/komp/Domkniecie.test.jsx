import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Kompendium from '../Kompendium.jsx'
import { COMPENDIUM } from '../../../lib/compendium.js'
import { atomyRozdzialu, atomyZ } from '../../../lib/compendium/karty.js'

const otworz = (cat = 'python') =>
  render(<Kompendium categoryId={cat} name="Python" onClose={() => {}} />)

const doRozdzialu = async (nazwa) => await userEvent.click(screen.getByRole('button', { name: nazwa }))

describe('rozdział Sedno — usunięty', () => {
  it.each(Object.keys(COMPENDIUM))('%s — zero atomów sedna', (cat) => {
    expect(atomyRozdzialu(atomyZ(COMPENDIUM[cat], cat), 'sedno')).toHaveLength(0)
  })

  it('zakładki Pythona nie zawierają Sedna', () => {
    otworz()
    expect(screen.queryByRole('button', { name: 'Sedno' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Praktyka' })).toBeInTheDocument()
  })
})

describe('rozdział źródeł', () => {
  it('renderuje klikalne odnośniki, nie tylko dymek', async () => {
    const { container } = otworz()
    await doRozdzialu('Skąd to wiadomo')
    const linki = container.querySelectorAll('.komp-zrodlo-link')
    expect(linki.length).toBeGreaterThan(8)
    for (const a of linki) {
      expect(a.getAttribute('href')).toMatch(/^https?:\/\//)
    }
  })

  it('jest ostatnim rozdziałem i nie ma pagera', async () => {
    const { container } = otworz()
    const zakladki = [...container.querySelectorAll('.komp-roz')].map((b) => b.textContent)
    expect(zakladki[zakladki.length - 1]).toBe('Skąd to wiadomo')
    await doRozdzialu('Skąd to wiadomo')
    expect(container.querySelector('.komp-pager')).toBeNull()
  })
})

describe('guardrail anty-doomscroll', () => {
  it('koniec rozdziału jest widoczny, a nie tylko wyszarzony', async () => {
    const { container } = otworz()
    await doRozdzialu('Terminy')
    const dalej = screen.getByRole('button', { name: 'Następna' })
    expect(dalej).not.toBeDisabled()
    expect(container.querySelector('.komp-koniec')).toBeNull()

    const talia = atomyRozdzialu(atomyZ(COMPENDIUM.python, 'python'), 'terminy')
    for (let n = 1; n < talia.length; n++) await userEvent.click(dalej)

    expect(dalej).toBeDisabled()
    const koniec = container.querySelector('.komp-koniec')
    expect(koniec).toBeTruthy()
    expect(koniec.textContent).toMatch(/nic się tu nie doładuje/i)
  })

  it('mapa mówi wprost, co ma źródło, a co jest układem autorskim', () => {
    const { container } = otworz()
    const nota = container.querySelector('.komp-mapa-nota')
    expect(nota).toBeTruthy()
    expect(within(nota).getByText(/układem autorskim/i)).toBeInTheDocument()
  })
})
