import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DefaultArg from './DefaultArg.jsx'
import Zakres from './Zakres.jsx'
import KolumnaTyp from './KolumnaTyp.jsx'
import PetlaWektor from './PetlaWektor.jsx'

describe('mutowalny default — mechanika', () => {
  it('trzy wywołania rosną jedną listę; None daje nową', async () => {
    render(<DefaultArg />)
    const wolaj = () => screen.getByRole('button', { name: 'wywołaj f(n)' })
    await userEvent.click(wolaj())
    await userEvent.click(wolaj())
    await userEvent.click(wolaj())
    expect(screen.getByText('acc = [1, 2, 3]')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Przełącz na None' }))
    await userEvent.click(wolaj())
    expect(screen.getByText('acc = [4]')).toBeInTheDocument()
  })
})

describe('zakres nazwy — mechanika', () => {
  it('bez global pada; z global zmienia x na zewnątrz', async () => {
    render(<Zakres />)
    await userEvent.click(screen.getByRole('button', { name: 'uruchom f()' }))
    expect(screen.getByText(/UnboundLocalError/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Włącz global' }))
    await userEvent.click(screen.getByRole('button', { name: 'uruchom f()' }))
    expect(screen.getByText('x (plik) = 2')).toBeInTheDocument()
  })
})

describe('typ kolumny — mechanika', () => {
  it('wstawienie tekstu zmienia sumę w sklejanie', async () => {
    render(<KolumnaTyp />)
    expect(screen.getByText('sum = 6')).toBeInTheDocument()
    expect(screen.getByText('dtype = int64')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'wstaw „brak”' }))
    expect(screen.getByText('sum = 123brak')).toBeInTheDocument()
    expect(screen.getByText('dtype = object')).toBeInTheDocument()
  })
})

describe('pętla kontra wektor — mechanika', () => {
  it('przełączenie zmienia liczbę kroków interpretera', async () => {
    render(<PetlaWektor />)
    expect(screen.getByText('kroki interpretera: 5')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Pokaż wektor' }))
    expect(screen.getByText('kroki interpretera: 1')).toBeInTheDocument()
  })
})
