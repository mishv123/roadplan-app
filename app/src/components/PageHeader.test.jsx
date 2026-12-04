import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PageHeader from './PageHeader.jsx'

describe('PageHeader', () => {
  it('renderuje kicker i tytuł jako h1', () => {
    render(<PageHeader kicker="Sektor 02" title="Mapa" />)
    expect(screen.getByText('Sektor 02')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Mapa' })).toBeInTheDocument()
  })
})
