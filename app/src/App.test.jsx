import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  it('renderuje Dziś na /i nawiguje do Stack', async () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /^dziś$/i })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: /stack/i }))
    expect(screen.getByRole('heading', { level: 1, name: /^stack$/i })).toBeInTheDocument()
  })

  it('sidebar ma dokładnie 5 pozycji bez numerów sektorów', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: /nawigacja główna/i })
    expect(within(nav).getAllByRole('link')).toHaveLength(5)
    expect(nav.textContent).not.toMatch(/\(06\)|\(07\)|\(08\)/)
  })

  it('każda pozycja sidebara renderuje swój widok', async () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: /nawigacja główna/i })
    expect(screen.getByRole('heading', { name: /^dziś$/i })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: /stack/i }))
    expect(screen.getByRole('navigation', { name: /zakładki stacku/i })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: /balans/i }))
    expect(screen.getByRole('heading', { level: 1, name: /^balans$/i })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: /ciało/i }))
    expect(screen.getByRole('heading', { name: /ciało/i })).toBeInTheDocument()
    await userEvent.click(within(nav).getByRole('link', { name: /tydzień/i }))
    expect(screen.getByRole('heading', { level: 1, name: /tydzień/i })).toBeInTheDocument()
  })

  it('sidebar pokazuje branding i kopię zapasową', () => {
    render(<App />)
    expect(screen.getByText(/^Roadplan$/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /eksport/i })).toBeInTheDocument()
    expect(screen.queryByText(/SYS/)).not.toBeInTheDocument()
  })
})

describe('App — kopia zapasowa', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('import kopii woła location.reload', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', {
      href: 'http://localhost/',
      origin: 'http://localhost',
      reload,
    })
    render(<App />)

    const kopia = {
      app: 'roadplan',
      exportedAt: '2026-08-23T00:00:00.000Z',
      stores: {},
    }
    const file = new File([JSON.stringify(kopia)], 'kopia.json', { type: 'application/json' })
    const input = screen.getByLabelText(/plik kopii zapasowej/i)
    fireEvent.change(input, { target: { files: [file] } })
    await waitFor(() => expect(reload).toHaveBeenCalled())
  })
})

describe('App — trasy tygodnia', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('/tydzien renderuje samodzielny planer', () => {
    window.history.pushState({}, '', '/tydzien')
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /tydzień/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /generuj tydzień/i })).toBeInTheDocument()
  })

  it('/tydzien-hub renderuje dyrektywę, plan dnia i planer', () => {
    window.history.pushState({}, '', '/tydzien-hub')
    render(<App />)
    expect(screen.getByText(/DYREKTYWA/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /tydzień/i })).toBeInTheDocument()
  })
})
