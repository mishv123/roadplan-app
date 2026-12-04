import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Dzien from './Dzien.jsx'
import { useDayStore } from '../store/dayStore.js'
import { usePathStore } from '../store/pathStore.js'
import { solarCalc } from '../lib/solar.js'

function renderDzien(now) {
  return render(
    <MemoryRouter>
      <Dzien now={now} />
    </MemoryRouter>,
  )
}

describe('Dzien', () => {
  beforeEach(() => {
    localStorage.clear()
    useDayStore.setState({ rhythm: { stack: '', balans: '', cialo: '' }, weekendReturn: '' })
    usePathStore.setState({ statusById: {}, legacyDone: {} })
  })

  it('w poniedziałek pokazuje task Stack i tylko niepuste akcje', () => {
    renderDzien(new Date(2026, 7, 24))
    expect(screen.getByRole('heading', { level: 1, name: /^dziś$/i })).toBeInTheDocument()
    expect(screen.getByText(/poniedziałek, 24 sierpnia/i)).toBeInTheDocument()
    const doors = document.querySelector('.dzien-doors')
    expect(within(doors).getByText(/Napisz krótki skrypt/i)).toBeInTheDocument()
    expect(screen.queryByText(/helsinki/i)).not.toBeInTheDocument()
    expect(within(doors.querySelector('article')).getByRole('link', { name: /^otwórz$/i })).toHaveAttribute(
      'href',
      '/stack?topic=prog-python-basics',
    )
    expect(screen.queryByText(/puste\. ustawisz w niedzielę/i)).not.toBeInTheDocument()
    expect(within(doors).getByText(/Rozpocznij Sesja A/i)).toBeInTheDocument()
    const jutro = screen.getByRole('contentinfo', { name: /jutro/i })
    expect(jutro).toHaveTextContent(/Napisz krótki skrypt/i)
    expect(jutro).not.toHaveTextContent(/puste/i)
  })

  it('w tygodniu pokazuje zwrot z dayStore gdy dzień się sypie', () => {
    useDayStore.setState({
      rhythm: { stack: '', balans: '', cialo: '' },
      weekendReturn: 'Jedna karta demo, 25 min, bez telefonu.',
    })
    renderDzien(new Date(2026, 7, 24))
    expect(screen.getByRole('status', { name: /gdy dzień się sypie/i })).toHaveTextContent(
      /Jedna karta demo, 25 min, bez telefonu/,
    )
  })

  it('w_toku nie przesuwa tematu; sprawdzone_zadaniem tak', () => {
    usePathStore.setState({ statusById: { 'prog-python-basics': 'w_toku' }, legacyDone: {} })
    renderDzien(new Date(2026, 7, 24))
    expect(within(document.querySelector('.dzien-doors')).getByText(/Napisz krótki skrypt/i)).toBeInTheDocument()
    cleanup()
    usePathStore.setState({ statusById: { 'prog-python-basics': 'sprawdzone_zadaniem' }, legacyDone: {} })
    renderDzien(new Date(2026, 7, 24))
    expect(within(document.querySelector('.dzien-doors')).getByText(/Bieżący zakres filarów ma dowody/i)).toBeInTheDocument()
  })

  it('niedzielny rytm Stack zostaje na drzwiach zamiast tematu', async () => {
    renderDzien(new Date(2026, 7, 23))
    const form = screen.getByRole('form', { name: /rytm tygodnia/i })
    const stack = form.querySelector('input')
    await userEvent.type(stack, 'QGIS CRS')
    expect(useDayStore.getState().rhythm.stack).toBe('QGIS CRS')
    expect(within(document.querySelector('.dzien-doors')).getByText('QGIS CRS')).toBeInTheDocument()
  })

  it('pasek dnia: wschód, zachód i postęp w południe', () => {
    const noon = new Date(2026, 7, 24, 12, 0, 0)
    const astro = solarCalc(noon)
    renderDzien(noon)
    expect(screen.getByText(astro.rise)).toBeInTheDocument()
    expect(screen.getByText(astro.set)).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: /postęp dnia/i })
    const pct = Number(bar.getAttribute('aria-valuenow'))
    expect(pct).toBeGreaterThan(20)
    expect(pct).toBeLessThan(80)
  })
})
