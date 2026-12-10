import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses } from '../src/storage'

// Stored expenses carry the id added by the add flow; the list needs it as a key.
type StoredExpense = ExpenseDraft & { id: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

// The dashboard has a "By category" block and the expense list side by side; queries
// about the list are scoped to its region so they do not match the breakdown. The
// region's accessible name comes from its heading "Expenses (newest first)".
function expenseList() {
  return screen.getByRole('region', { name: /expenses/i })
}

describe('dashboard', () => {
  beforeEach(() => {
    // Freeze the clock so "this month" is always November 2026.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists every expense newest first and totals the current month', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const items = within(expenseList()).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(items[1]).toHaveTextContent('7.50 €')
    expect(items[1]).toHaveTextContent('Transport')
    expect(items[1]).toHaveTextContent('2026-10-05')

    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })

  it('says there is nothing to show and totals 0.00 € when there are no expenses', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
  })

  it('deletes only the confirmed expense from the list, the total and storage', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(within(within(expenseList()).getByText(/Food/)).getByRole('button', { name: /^delete /i }))

    const items = within(expenseList()).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Transport')
    expect(within(expenseList()).queryByText(/Food/)).not.toBeInTheDocument()
    // RVW-035: the breakdown must reflect the deletion too — no Food spend this month.
    expect(screen.queryByRole('region', { name: /by category/i })).not.toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual([stored[0]])
  })

  it('keeps the list, the total and storage when the deletion is not confirmed', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    renderDashboard()

    fireEvent.click(within(within(expenseList()).getByText(/Food/)).getByRole('button', { name: /^delete /i }))

    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })

  // RVW-024: a stored row with no id is a realistic input (saveExpenses accepts bare
  // drafts); Delete on it must be ignored, not crash, and the row must still render.
  it('ignores a Delete click on a row that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-11-05' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(within(expenseList()).getByRole('button', { name: /^delete /i }))

    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
    expect(loadExpenses()).toEqual([{ amount: 7.5, category: 'Transport', date: '2026-11-05' }])
  })
})
