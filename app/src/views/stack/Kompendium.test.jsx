import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Kompendium, { KompendiumWstep } from './Kompendium.jsx'
import Aliasing from './komp/eli5/Aliasing.jsx'
import { COMPENDIUM } from '../../lib/compendium.js'

const PY = COMPENDIUM.python

describe('Kompendium — książka kart', () => {
  it('startuje od tierlisty, nie od wykładu', () => {
    render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    expect(screen.getByText('Co trzeba wiedzieć przed czym')).toBeInTheDocument()
    expect(screen.queryByText('Słownik roboczy')).not.toBeInTheDocument()
  })

  it('główny panel ma layout książki bez scrolla wykładu', () => {
    const { container } = render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    expect(container.querySelector('.komp-book')).toBeTruthy()
  })

  it('kategoria bez wpisu nie renderuje nic', () => {
    const { container } = render(<Kompendium categoryId="math" name="Matematyka" onClose={() => {}} />)
    expect(container.innerHTML).toBe('')
  })

  it('„Wróć do listy" woła zamknięcie', async () => {
    const onClose = vi.fn()
    render(<Kompendium categoryId="python" name="Python" onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Wróć do listy' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('rozdział Składnia pokazuje jeden artykuł, następna zmienia hasło', async () => {
    render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Składnia' }))
    expect(screen.getByText(PY.skladnia[0].haslo)).toBeInTheDocument()
    expect(screen.queryByText(PY.skladnia[1].haslo)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Następna' }))
    expect(screen.getByText(PY.skladnia[1].haslo)).toBeInTheDocument()
  })

  it('artykuł składni pokazuje kod bez przewracania', async () => {
    const { container } = render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Składnia' }))
    expect(container.querySelector('.komp-karta-code').textContent).toBe(PY.skladnia[0].skladnia)
    expect(screen.queryByRole('button', { name: 'Przewróć' })).not.toBeInTheDocument()
  })

  it('kafel mapy otwiera klikniętą sekcję, nie pierwszą z rozdziału', async () => {
    const ndarray = PY.terminy.find((s) => s.id === 'ndarray')
    render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: ndarray.haslo }))
    expect(screen.getByText(ndarray.jednymZdaniem)).toBeInTheDocument()
    expect(screen.queryByText(PY.terminy[0].jednymZdaniem)).not.toBeInTheDocument()
  })

  it('fiszka nie ma punktacji', async () => {
    render(<Kompendium categoryId="python" name="Python" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fiszki' }))
    const tekst = document.body.textContent.toLowerCase()
    for (const zakazane of ['punktacj', 'wynik', 'brawo', 'z rzędu', '%']) {
      expect(tekst).not.toContain(zakazane)
    }
  })
})

describe('KompendiumWstep', () => {
  it('pokazuje jedno zdanie i wejście', () => {
    render(<KompendiumWstep categoryId="python" onOpen={() => {}} />)
    expect(screen.getByText(PY.lead)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kompendium' })).toBeInTheDocument()
  })

  it('kategoria bez wpisu nie pokazuje wejścia', () => {
    const { container } = render(<KompendiumWstep categoryId="math" onOpen={() => {}} />)
    expect(container.innerHTML).toBe('')
  })
})

describe('Kompendium — DevTools jako szkielet', () => {
  it('szkielet renderuje mapę-zapowiedź, nie pustkę', () => {
    render(<Kompendium categoryId="devtools" name="Matematyka" onClose={() => {}} />)
    expect(screen.getByText('Co trzeba wiedzieć przed czym')).toBeInTheDocument()
    expect(screen.getByText(/Kafelki to zapowiedź/)).toBeInTheDocument()
    expect(screen.getByText(/jest szkieletem/)).toBeInTheDocument()
  })

  it('kafelek zapowiedzi nie otwiera sekcji — nie ma artykułu ani Następnej', async () => {
    const { container } = render(<Kompendium categoryId="devtools" name="Matematyka" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'repozytorium' }))
    expect(container.querySelector('.komp-artykul')).toBeNull()
    expect(screen.getByText('Co trzeba wiedzieć przed czym')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Następna' })).not.toBeInTheDocument()
  })

  it('rozdział Skąd to wiadomo nie wysypuje się na pustych źródłach', async () => {
    const { container } = render(<Kompendium categoryId="devtools" name="Matematyka" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Skąd to wiadomo' }))
    expect(container.querySelector('.komp-tiery')).toBeNull()
    expect(container.querySelector('.komp-artykul')).toBeNull()
  })

  it('szkielet nie obiecuje otwierania sekcji', () => {
    render(<Kompendium categoryId="devtools" name="Matematyka" onClose={() => {}} />)
    expect(screen.queryByText(/Kafel otwiera sekcję/)).not.toBeInTheDocument()
  })
})

describe('KompendiumWstep — wejście DevTools', () => {
  it('szkielet pokazuje lead i wejście', () => {
    render(<KompendiumWstep categoryId="devtools" onOpen={() => {}} />)
    expect(screen.getByText(/Ten rozdział jest szkieletem/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kompendium' })).toBeInTheDocument()
  })
})
describe('Aliasing — mechanika, nie sama obecność', () => {
  const komorki = (c) => [...c.querySelectorAll('.ali-val')].map((t) => t.textContent)

  it('dopóki b jest aliasem, dopisanie widać w jednej liście', async () => {
    const { container } = render(<Aliasing />)
    expect(komorki(container)).toEqual(['1', '2'])
    await userEvent.click(screen.getByRole('button', { name: 'a.append(…)' }))
    // Jedna lista na ekranie, więc trzeci element pojawia się raz — i dotyczy obu nazw.
    expect(komorki(container)).toEqual(['1', '2', '3'])
    expect(screen.getByText(/jedna lista, dwa imiona/)).toBeInTheDocument()
  })

  it('dopisanie „przez b" też trafia w tę samą listę', async () => {
    const { container } = render(<Aliasing />)
    await userEvent.click(screen.getByRole('button', { name: 'b.append(…)' }))
    expect(komorki(container)).toEqual(['1', '2', '3'])
  })

  it('dopiero list(a) rozdziela nazwy', async () => {
    const { container } = render(<Aliasing />)
    await userEvent.click(screen.getByRole('button', { name: 'b = list(a)' }))
    // Dwie listy po dwa elementy.
    expect(komorki(container)).toEqual(['1', '2', '1', '2'])
    await userEvent.click(screen.getByRole('button', { name: 'a.append(…)' }))
    expect(komorki(container)).toEqual(['1', '2', '3', '1', '2'])
    expect(screen.getByText(/Dopiero list\(a\) stworzyło drugą listę/)).toBeInTheDocument()
  })

  it('po skopiowaniu nie da się już kopiować drugi raz', async () => {
    render(<Aliasing />)
    await userEvent.click(screen.getByRole('button', { name: 'b = list(a)' }))
    expect(screen.getByRole('button', { name: 'b = list(a)' })).toBeDisabled()
  })

  it('„Od nowa" wraca do stanu wyjściowego', async () => {
    const { container } = render(<Aliasing />)
    await userEvent.click(screen.getByRole('button', { name: 'b = list(a)' }))
    await userEvent.click(screen.getByRole('button', { name: 'Od nowa' }))
    expect(komorki(container)).toEqual(['1', '2'])
    expect(screen.getByRole('button', { name: 'b = list(a)' })).not.toBeDisabled()
  })
})
