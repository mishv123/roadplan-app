import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Efemerydy from './Efemerydy.jsx'
import { moonPhase } from '../lib/ephemeris.js'

const sierpien = (h = 14) => new Date(2026, 7, 24, h, 0, 0)

describe('Efemerydy', () => {
  it('pokazuje ubytek światła względem wczoraj', () => {
    render(<Efemerydy now={sierpien()} />)
    expect(screen.getByText(/Krócej o \d+ min \d+ s niż wczoraj/)).toBeInTheDocument()
  })

  it('nazywa fazę Księżyca i rysuje tarczę', () => {
    const { container } = render(<Efemerydy now={sierpien()} />)
    expect(screen.getByText(moonPhase(sierpien()).name)).toBeInTheDocument()
    expect(container.querySelector('.dzien-eph-moon path')).toBeTruthy()
  })

  it('podaje złotą godzinę i odległość do przesilenia', () => {
    render(<Efemerydy now={sierpien()} />)
    expect(screen.getByText(/złota godzina \d\d:\d\d–\d\d:\d\d/)).toBeInTheDocument()
    expect(screen.getByText(/równonoc jesienna za 29 dni/)).toBeInTheDocument()
  })

  it('w dzień stawia marker na łuku, w nocy nie', () => {
    const dzien = render(<Efemerydy now={sierpien(14)} />)
    expect(dzien.container.querySelector('.dzien-eph-arc-svg circle')).toBeTruthy()
    dzien.unmount()
    const noc = render(<Efemerydy now={sierpien(23)} />)
    expect(noc.container.querySelector('.dzien-eph-arc-svg path')).toBeTruthy()
    expect(noc.container.querySelector('.dzien-eph-arc-svg circle')).toBeNull()
  })

  it('podpisuje łuk południem słonecznym, nie godziną dwunastą', () => {
    render(<Efemerydy now={sierpien()} />)
    const cap = screen.getByText(/·\s*\d+°/)
    expect(cap.textContent).toMatch(/^12:4\d · \d+°$/)
    expect(cap.textContent).not.toMatch(/^12:00/)
  })

  it('tarcza rosnąca i ubywająca mają lustrzane transformacje', () => {
    // Pół cyklu dalej faza jest po drugiej stronie — glif musi się odbić.
    const a = render(<Efemerydy now={new Date(2026, 7, 20, 14, 0)} />)
    const pathA = a.container.querySelector('.dzien-eph-moon path').getAttribute('transform')
    a.unmount()
    const b = render(<Efemerydy now={new Date(2026, 8, 5, 14, 0)} />)
    const pathB = b.container.querySelector('.dzien-eph-moon path').getAttribute('transform')
    expect(pathA).not.toBe(pathB)
  })

  it('faza nieba steruje kolorem, tak jak w DayBar', () => {
    const dzien = render(<Efemerydy now={sierpien(14)} />)
    expect(dzien.container.querySelector('.dzien-eph')).toHaveAttribute('data-phase', 'day')
    dzien.unmount()
    const noc = render(<Efemerydy now={sierpien(23)} />)
    expect(noc.container.querySelector('.dzien-eph')).toHaveAttribute('data-phase', 'night')
  })

  it('trzyma kolor w CSS, markup zostaje na currentColor', () => {
    const { container } = render(<Efemerydy now={sierpien()} />)
    // Kolor jest w CSS i wyprowadzony z gradientu DayBar — markup zostaje na currentColor.
    const svg = container.querySelector('.dzien-eph').innerHTML
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,6}/)
    expect(svg).not.toMatch(/rgb\(|hsl\(/)
    expect(svg).toMatch(/currentColor/)
  })
})
