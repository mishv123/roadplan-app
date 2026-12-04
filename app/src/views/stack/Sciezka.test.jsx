import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Sciezka from './Sciezka.jsx'
import Nauka from './Nauka.jsx'
import { usePathStore } from '../../store/pathStore.js'

describe('Ścieżki', () => {
  beforeEach(() => usePathStore.setState({ statusById: {}, legacyDone: {}, done: {} }))

  it('Rdzeń pokazuje temat demo, a Później jest puste', async () => {
    render(<Sciezka />)
    expect(screen.getByRole('heading', { name: 'Rdzeń' })).toBeInTheDocument()
    expect(screen.getByText('Python — podstawy (demo)')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Później' }))
    expect(screen.getByRole('heading', { name: 'Później' })).toBeInTheDocument()
    expect(screen.queryByText('Wektory i macierze')).not.toBeInTheDocument()
  })

  it('otwierają istniejące kompendium przez compendiumId tematu', async () => {
    const { container } = render(<Sciezka />)
    const row = screen.getByText('Python — podstawy (demo)').closest('li')
    await userEvent.click(row.querySelector('button'))
    expect(screen.getByText('Co trzeba wiedzieć przed czym')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Wróć do listy' }))
    expect(container.querySelector('.stack-track-list')).toBeTruthy()
  })
})

describe('Nauka', () => {
  it('pokazuje jeden przykładowy blok z jednym przedmiotem', () => {
    render(<Nauka />)
    expect(screen.getByRole('heading', { name: 'Blok demo' })).toBeInTheDocument()
    expect(screen.getByText('Materiał przykładowy')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('nie udaje semestrów uczelni', () => {
    render(<Nauka />)
    expect(screen.queryByRole('button', { name: 'Semestr 4' })).not.toBeInTheDocument()
    expect(screen.queryByText(/S3|Semestry/)).not.toBeInTheDocument()
    expect(screen.getByText(/Przykładowy blok/)).toBeInTheDocument()
  })
})
