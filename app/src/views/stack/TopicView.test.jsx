import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TopicView from './TopicView.jsx'
import { usePathStore } from '../../store/pathStore.js'

describe('TopicView', () => {
  beforeEach(() => usePathStore.setState({ statusById: {}, legacyDone: {}, done: {} }))

  it('prowadzi od tematu do próby, źródła i ręcznego statusu', async () => {
    render(<TopicView topicId="prog-python-basics" onClose={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Python — podstawy (demo)' })).toBeInTheDocument()
    expect(screen.getByText(/Napisz krótki skrypt/)).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Status: Python/ }), 'sprawdzone_zadaniem')
    expect(usePathStore.getState().statusById['prog-python-basics']).toBe('sprawdzone_zadaniem')
    expect(screen.getByRole('link', { name: /Dokumentacja języka/ })).toHaveAttribute('href', expect.stringContaining('docs.python.org'))
  })

  it('otwiera powiązane kompendium', async () => {
    render(<TopicView topicId="prog-python-basics" onClose={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /Otwórz całą kategorię/ }))
    expect(screen.getByText('Co trzeba wiedzieć przed czym')).toBeInTheDocument()
  })
})
