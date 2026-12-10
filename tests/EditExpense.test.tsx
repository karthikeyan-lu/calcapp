import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses } from '../src/storage'

type StoredExpense = ExpenseDraft & { id: string }

function renderEdit(id: string) {
  const router = createMemoryRouter(routes, { initialEntries: [`/edit/${id}`] })
  return render(<RouterProvider router={router} />)
}

describe('edit an expense', () => {
  // TST-008 — REQ-002
  it('prefills the form and saves the edited expense', () => {
    const stored: StoredExpense[] = [{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }]
    saveExpenses(stored)

    renderEdit('e1')

    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '50' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Transport' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-15' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(loadExpenses()).toEqual([{ id: 'e1', amount: 50, category: 'Transport', date: '2026-11-15' }])
  })

  // TST-009 — REQ-002 (invalid edit rejected)
  it('rejects an invalid edit and leaves storage unchanged', () => {
    const stored: StoredExpense[] = [{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }]
    saveExpenses(stored)

    renderEdit('e1')

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })

  it('shows a not-found message for an unknown id', () => {
    renderEdit('nope')

    expect(screen.getByText(/not found/i)).toBeInTheDocument()
  })
})
