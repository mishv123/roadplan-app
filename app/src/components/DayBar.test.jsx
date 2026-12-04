import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import DayBar from './DayBar.jsx'

describe('DayBar', () => {
  it('w południe: słońce i postęp dnia', () => {
    render(<DayBar now={new Date(2026, 7, 24, 12, 0, 0)} />)
    expect(screen.getByLabelText(/^słońce$/i)).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: /postęp dnia/i })
    const pct = Number(bar.getAttribute('aria-valuenow'))
    expect(pct).toBeGreaterThan(20)
    expect(pct).toBeLessThan(80)
  })

  it('po zachodzie: księżyc i postęp nocy', () => {
    render(<DayBar now={new Date(2026, 7, 24, 23, 0, 0)} />)
    const icon = screen.getByLabelText(/^księżyc$/i)
    expect(icon.closest('.dzien-sun')).toHaveAttribute('data-phase', 'night')
    expect(screen.queryByLabelText(/^słońce$/i)).not.toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: /postęp nocy/i })
    expect(Number(bar.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  })

  it('nocą etykiety to zachód → wschód, nie wschód → zachód', () => {
    const { container } = render(<DayBar now={new Date(2026, 7, 24, 23, 0, 0)} />)
    const bar = screen.getByRole('progressbar', { name: /postęp nocy/i })
    const [zachod, wschod] = bar.getAttribute('aria-valuetext').split(' – ')
    const etykiety = [...container.querySelectorAll('.dzien-sun-t')].map((e) => e.textContent)
    expect(etykiety).toEqual([zachod, wschod.split(',')[0]])
  })
})
