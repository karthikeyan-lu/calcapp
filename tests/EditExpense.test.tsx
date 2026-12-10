import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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

  // RVW-094 — a /edit/e1 -> /edit/e2 route change must re-resolve the row, not keep e1.
  it('re-resolves the row when the route changes from one id to another', async () => {
    // this case awaits navigation, so it needs real timers (waitFor polls with setTimeout)
    vi.useRealTimers()
    saveExpenses([
      { id: 'e1', amount: 10, category: 'Food', date: '2026-12-01' },
      { id: 'e2', amount: 20, category: 'Transport', date: '2026-12-02' },
    ])
    const router = createMemoryRouter(routes, { initialEntries: ['/edit/e1'] })
    render(<RouterProvider router={router} />)

    expect(screen.getByLabelText('Amount')).toHaveValue(10)

    await router.navigate('/edit/e2')

    await waitFor(() => expect(screen.getByLabelText('Amount')).toHaveValue(20))
    expect(screen.getByLabelText('Category')).toHaveValue('Transport')
  })

  // RVW-061 — the edit is applied to the current stored list, not the mount snapshot.
  it('keeps a row added elsewhere between mount and save', () => {
    saveExpenses([{ id: 'e1', amount: 10, category: 'Food', date: '2026-12-01' }])
    renderEdit('e1')

    // another actor adds a row after the form mounted
    saveExpenses([
      { id: 'e1', amount: 10, category: 'Food', date: '2026-12-01' },
      { id: 'e2', amount: 5, category: 'Transport', date: '2026-12-02' },
    ])

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '20' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(loadExpenses()).toEqual([
      { id: 'e1', amount: 20, category: 'Food', date: '2026-12-01' },
      { id: 'e2', amount: 5, category: 'Transport', date: '2026-12-02' },
    ])
  })

  // RVW-061 — if the row was removed elsewhere, the save is reported, not silently dropped.
  it('reports an error when the expense no longer exists at save time', () => {
    saveExpenses([{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }])
    renderEdit('e1')

    // the expense is deleted elsewhere after the form mounted
    saveExpenses([])

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/no longer exists/i)
    expect(screen.getByRole('heading', { name: 'Edit Expense' })).toBeInTheDocument()
  })

  // RVW-069 — Cancel is a button beside Save that returns to the dashboard unchanged.
  it('cancels the edit with a button beside Save and leaves storage unchanged', () => {
    const stored: StoredExpense[] = [{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-01' }]
    saveExpenses(stored)
    renderEdit('e1')

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '99' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })

  it('shows a status message for an unknown id', () => {
    renderEdit('nope')

    expect(screen.getByText(/could not be found/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toBeInTheDocument()
  })
})
