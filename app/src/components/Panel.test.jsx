import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Panel from './Panel.jsx'

describe('Panel', () => {
  it('renderuje etykietę i dzieci', () => {
    render(
      <Panel label="Telemetria">
        <p>zawartość</p>
      </Panel>,
    )
    expect(screen.getByText('Telemetria')).toBeInTheDocument()
    expect(screen.getByText('zawartość')).toBeInTheDocument()
  })

  it('bez label nie renderuje nagłówka panelu', () => {
    const { container } = render(<Panel>x</Panel>)
    expect(container.querySelector('.panel-label')).toBeNull()
  })
})
