import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('../../data/bodyPlans.js', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, GYM_AB: [] }
})

import GymSession from './GymSession.jsx'

describe('GymSession — D-1 guard', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('puste GYM_AB nie wywraca widoku', () => {
    const strengthDay = new Date(2026, 8, 8, 12)
    expect(() => render(<GymSession date={strengthDay} />)).not.toThrow()
    expect(screen.getByRole('region', { name: /Sesja siłowa/i })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Rozpocznij/i })).toHaveLength(1)
  })
})
