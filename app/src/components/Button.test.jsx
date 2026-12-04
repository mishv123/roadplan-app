import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Button from './Button.jsx'

describe('Button', () => {
  it('renderuje się i reaguje na klik', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Zapisz</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Zapisz' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('variant accent dostaje klasę btn-accent', () => {
    render(<Button variant="accent">Start</Button>)
    expect(screen.getByRole('button', { name: 'Start' })).toHaveClass('btn-accent')
  })
})
