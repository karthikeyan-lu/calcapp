import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, saveExpenses } from '../src/storage'
import type { Expense } from '../src/storage'

// RVW-12: reuse the exported Expense type instead of redeclaring the shape.
type StoredExpense = Expense & { id: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

// The dashboard is a filtered view; queries about the list are scoped to its region.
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

  it('defaults to the current month, and shows all expenses when the filter is cleared', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)

    renderDashboard()

    // default filter = current month (November 2026)
    let items = within(expenseList()).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Food')
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()

    // clear the month filter -> all expenses, newest first
    fireEvent.change(screen.getByLabelText('Month'), { target: { value: 'All' } })
    items = within(expenseList()).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Food')
    expect(items[1]).toHaveTextContent('Transport')
    expect(screen.getByText('Total: 50.00 €')).toBeInTheDocument()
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

    // the only current-month expense is gone: a filter-specific empty view (RVW-050)
    expect(screen.getByText(/no expenses match this filter/i)).toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /by category/i })).not.toBeInTheDocument()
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

    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })

  // RVW-024: a stored row with no id is a realistic input; Delete on it is ignored.
  it('ignores a Delete click on a row that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-11-05' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(within(expenseList()).getByRole('button', { name: /^delete /i }))

    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
    expect(loadExpenses()).toEqual([{ amount: 7.5, category: 'Transport', date: '2026-11-05' }])
  })
})
