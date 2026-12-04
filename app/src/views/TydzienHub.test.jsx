import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TydzienHub from './TydzienHub.jsx'
import { useAppStore } from '../store/appStore.js'
import { dateKey } from '../lib/derive.js'

function renderHub() {
  return render(
    <MemoryRouter>
      <TydzienHub />
    </MemoryRouter>,
  )
}

describe('TydzienHub — dyrektywa + plan dnia + planer', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({
      events: [],
      activity: {},
      taskChecked: {},
      learn: {},
      reviews: {},
      skills: [],
      customCats: [],
      catNotes: {},
      config: { hourlyRate: 30, weekWork: {} },
    })
  })

  it('renderuje DYREKTYWĘ i planer tygodnia', () => {
    renderHub()
    expect(screen.getByText(/DYREKTYWA/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /tydzień/i })).toBeInTheDocument()
  })

  it('pokazuje pusty stan planu dnia gdy brak bloków', () => {
    renderHub()
    expect(screen.getByText(/BRAK BLOKÓW DZIŚ/i)).toBeInTheDocument()
  })

  it('odhaczenie bloku planu dnia przełącza completed w store', () => {
    const now = new Date()
    const mon = new Date(now)
    mon.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    const wid = dateKey(mon)
    const dayIdx = (now.getDay() + 6) % 7
    useAppStore.setState({
      events: [{ id: 'ev1', weekId: wid, day: dayIdx, from: '08:00', to: '09:00', label: 'Test blok', completed: false }],
    })
    renderHub()
    expect(screen.getAllByText('Test blok').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: /odhacz blok test blok/i }))
    expect(useAppStore.getState().events[0].completed).toBe(true)
  })

  it('hub nie renderuje serii ani heatmapy', () => {
    renderHub()
    const tekst = document.querySelector('.home').textContent.toLowerCase()
    expect(tekst).not.toMatch(/z rzędu|seria|streak/)
    expect(document.querySelector('.ag-grid')).toBeNull()
    expect(document.querySelector('.gg-bar')).toBeNull()
  })
})
