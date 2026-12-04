import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Balans from './Balans.jsx'
import { useDayStore } from '../store/dayStore.js'

describe('Balans — rotacja i current', () => {
  beforeEach(() => {
    localStorage.clear()
    useDayStore.setState({ rhythm: { stack: '', balans: '', cialo: '' }, weekendReturn: '', balanceNow: {}, balancePriorities: { czytanie: 'primary', muzyka: 'secondary', film: 'light', fotografia: 'light', humanistyka: 'parked', komunikacja: 'parked', eksploracja: 'parked' }, plan: { teraz: '', dalej: '', zrobione: '' } })
  })

  it('pokazuje aktywne obszary i milczy o parked', () => {
    render(<Balans />)
    expect(screen.getByRole('heading', { level: 1, name: /^balans$/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Czytanie' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Muzyka' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Humanistyka' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Teraz: Czytanie')).toBeInTheDocument()
  })

  it('zapisuje current', async () => {
    render(<Balans />)
    await userEvent.type(screen.getByLabelText('Teraz: Czytanie'), 'Książka')
    expect(useDayStore.getState().balanceNow.czytanie).toBe('Książka')
    expect(screen.getByDisplayValue('Książka')).toBeInTheDocument()
  })
  it('zmiana priorytetu chowa obszar z ekranu głównego', async () => {
    render(<Balans />)
    await userEvent.selectOptions(screen.getByLabelText('Priorytet: Czytanie'), 'parked')
    expect(useDayStore.getState().balancePriorities.czytanie).toBe('parked')
    expect(screen.queryByRole('heading', { name: 'Czytanie' })).not.toBeInTheDocument()
  })
})
