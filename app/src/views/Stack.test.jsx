import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Stack from './Stack.jsx'
import { usePathStore } from '../store/pathStore.js'
import { dzienStackLine } from '../lib/stackDerive.js'

function renderStack(entries = ['/stack']) {
  return render(<MemoryRouter initialEntries={entries}><Stack /></MemoryRouter>)
}

describe('Stack — bieżący filar i temat', () => {
  beforeEach(() => {
    localStorage.clear()
    usePathStore.setState({ statusById: {}, legacyDone: {}, done: {} })
  })

  it('pokazuje trzy zakładki i jeden bieżący filar', () => {
    renderStack()
    const tabs = screen.getByRole('navigation', { name: /zakładki stacku/i })
    expect(within(tabs).getAllByRole('button').map((button) => button.textContent)).toEqual(['Teraz', 'Nauka', 'Później'])
    expect(screen.getByRole('heading', { name: 'Python — podstawy (demo)' })).toBeInTheDocument()
  })

  it('zmiana statusu kończy jedyny filar', async () => {
    renderStack()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /status: python/i }), 'sprawdzone_zadaniem')
    expect(screen.getByText(/bieżący zakres tego filaru ma dowody/i)).toBeInTheDocument()
  })

  it('Dziś wskazuje task tematu i zachowuje link', () => {
    const line = dzienStackLine({})
    expect(line.href).toBe('/stack?topic=prog-python-basics')
    expect(line.text).toMatch(/Napisz krótki skrypt/)
  })

  it('otwiera temat przez query i pokazuje zadanie oraz źródła', () => {
    renderStack(['/stack?topic=prog-python-basics'])
    const topic = document.querySelector('.stack-topic')
    expect(within(topic).getByRole('heading', { name: 'Python — podstawy (demo)' })).toBeInTheDocument()
    expect(within(topic).getByText(/Napisz krótki skrypt/)).toBeInTheDocument()
    expect(within(topic).getByRole('link', { name: /Dokumentacja języka/i })).toHaveAttribute('href', expect.stringContaining('docs.python.org'))
  })
})
