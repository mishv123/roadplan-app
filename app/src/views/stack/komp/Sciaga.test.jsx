import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Sciaga from './Sciaga.jsx'
import { COMPENDIUM } from '../../../lib/compendium.js'

const kompCss = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'komp.css'), 'utf8')

const zmienna = COMPENDIUM.python.terminy.find((s) => s.id === 'zmienna')

describe('Sciaga — strona-artykuł', () => {
  it('pokazuje prozę i kod obok siebie, pytanie na dole, bez flip', () => {
    const { container } = render(<Sciaga sekcja={zmienna} />)
    expect(container.querySelector('.komp-artykul-proza')).toBeTruthy()
    expect(container.querySelector('.komp-artykul-kod')).toBeTruthy()
    expect(screen.getByText(zmienna.jednymZdaniem)).toBeInTheDocument()
    expect(screen.getByText(zmienna.pytanie)).toBeInTheDocument()
    expect(container.querySelector('.komp-karta-code').textContent).toBe(zmienna.skladnia)
    expect(screen.queryByRole('button', { name: 'Przewróć' })).not.toBeInTheDocument()
  })

  it('poniżej 1200px kolumny składają się w jedną', () => {
    expect(kompCss).toMatch(/max-width:\s*1200px/)
    expect(kompCss).toMatch(/\.komp-artykul[\s\S]*grid-template-columns:\s*1fr/)
  })
})
