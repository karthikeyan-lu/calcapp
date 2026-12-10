import { fireEvent, render, screen, within } from '@testing-library/react'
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
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // TST-008 — REQ-002
  it('prefills the form, saves, and shows the edited expense on the dashboard', () => {
    const stored: StoredExpense[] = [{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }]
    saveExpenses(stored)

    renderEdit('e1')

    expect(screen.getByLabelText('Amount')).toHaveValue(42.5)
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '50' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Transport' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-15' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    // storage holds exactly the edit
    expect(loadExpenses()).toEqual([{ id: 'e1', amount: 50, category: 'Transport', date: '2026-12-15' }])
    // and the dashboard shows it
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: /expenses/i })).getByText(/50\.00 €/)).toBeInTheDocument()
  })

  // TST-009 — REQ-002 (invalid edit rejected)
  it('rejects an invalid edit (alert + aria-invalid) and leaves storage unchanged', () => {
    const stored: StoredExpense[] = [{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }]
    saveExpenses(stored)

    renderEdit('e1')

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true')
    expect(loadExpenses()).toEqual(stored)
  })

  // RVW-047/087 — a failed write must be surfaced, not reported as success.
  it('shows an error and stays on the form when the save fails', () => {
    saveExpenses([{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }])
    renderEdit('e1')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/could not save/i)
    expect(screen.getByRole('heading', { name: 'Edit Expense' })).toBeInTheDocument()
  })

  it('shows a status message for an unknown id', () => {
    renderEdit('nope')

    expect(screen.getByText(/could not be found/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toBeInTheDocument()
  })
})
