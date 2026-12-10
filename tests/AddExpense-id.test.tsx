import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses } from '../src/storage'

function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

// RVW-6 — crypto.randomUUID() needs a secure context; over plain HTTP or older
// Safari it is undefined and submit threw, losing the expense.
describe('RVW-6 — adding works without crypto.randomUUID', () => {
  it('still stores an expense with an id when randomUUID is unavailable', () => {
    vi.stubGlobal('crypto', {})

    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    const stored = loadExpenses()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ amount: 42.5, category: 'Food', date: '2026-11-10' })
    expect(typeof stored[0].id).toBe('string')
    expect(stored[0].id).not.toBe('')
  })
})
