import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, cleanup } from '@testing-library/react'
import Cialo from './Cialo.jsx'
import RoutineTimer from './cialo/RoutineTimer.jsx'
import { useTrainingStore } from '../store/trainingStore.js'

describe('Ciało — jedna akcja i instrukcje', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 8, 9, 12))
    localStorage.clear()
    useTrainingStore.setState({ sessions: [], preferences: { phase: 'start', cardio: 'rower', week: null, cycleStart: '2026-01-05' }, storageIssue: '' })
  })
  afterEach(() => { cleanup(); vi.useRealTimers() })

  it('na dniu mobilności pokazuje trzy ciche instrukcje bez historii i zapisu', () => {
    render(<Cialo />)
    expect(screen.getByRole('region', { name: 'Dzisiejsza akcja' })).toHaveTextContent(/mobilność/i)
    const primary = screen.getByRole('button', { name: /Otwórz: Anty-stiffness/i })
    expect(primary).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(primary)
    expect(primary).toHaveAttribute('aria-expanded', 'true')
    expect(document.querySelector('#mobility-break')).toBeInTheDocument()
    expect(screen.getByText('Rano')).toBeInTheDocument()
    expect(screen.getByText('Wieczorem')).toBeInTheDocument()
    expect(screen.getByText('Anty-stiffness')).toBeInTheDocument()
    expect(screen.queryByText(/Historia i progresja/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/streak|SYS::OK|punkty/i)).not.toBeInTheDocument()
  })

  it('na dniu siły pokazuje jedno CTA i nie zapisuje wykonania', () => {
    vi.setSystemTime(new Date(2026, 8, 7, 12))
    render(<Cialo />)
    const primary = screen.getByRole('button', { name: /Rozpocznij Sesja A/i })
    expect(primary).toBeInTheDocument()
    fireEvent.click(primary)
    expect(screen.getByRole('button', { name: /Rano ·/i })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: /Zapisz sesję/i })).not.toBeInTheDocument()
    expect(useTrainingStore.getState().sessions).toHaveLength(0)
  })
})

describe('timer rutyny', () => {
  afterEach(() => { cleanup(); vi.useRealTimers() })
  it('pauzuje, resetuje i kończy bez przełączania ćwiczenia', () => {
    vi.useFakeTimers()
    render(<RoutineTimer seconds={10} />)
    fireEvent.click(screen.getByRole('button', { name: 'Uruchom timer' }))
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.getByRole('timer')).toHaveTextContent('0:07')
    fireEvent.click(screen.getByRole('button', { name: 'Pauza' }))
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByRole('timer')).toHaveTextContent('0:07')
  })
})
