import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { saveExpenses } from '../src/storage'

type StoredExpense = ExpenseDraft & { id: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

describe('dashboard per-category totals', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // TST-005 — REQ-001 (integration)
  it('shows this month total per category from stored expenses', () => {
    const stored: StoredExpense[] = [
      { id: 'f1', amount: 42.5, category: 'Food', date: '2026-12-01' },
      { id: 'f2', amount: 7.5, category: 'Food', date: '2026-12-05' },
      { id: 't1', amount: 7.5, category: 'Transport', date: '2026-12-02' },
      { id: 'old', amount: 99, category: 'Food', date: '2026-11-15' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const block = screen.getByRole('region', { name: 'By category' })
    expect(within(block).getByText(/Food/)).toHaveTextContent('50.00 €')
    expect(within(block).getByText(/Transport/)).toHaveTextContent('7.50 €')
    // last month's expenses are not counted in the breakdown
    expect(within(block).getAllByRole('listitem')).toHaveLength(2)
  })

  // TST-006 — REQ-001 (e2e flow)
  it('shows the breakdown only when there is spend this month', () => {
    saveExpenses([{ id: 'f1', amount: 42.5, category: 'Food', date: '2026-12-01' }])
    const { unmount } = renderDashboard()
    expect(screen.getByRole('region', { name: 'By category' })).toBeInTheDocument()
    unmount()

    localStorage.clear()
    saveExpenses([{ id: 'old', amount: 99, category: 'Food', date: '2026-11-15' }])
    renderDashboard()

    expect(screen.queryByRole('region', { name: 'By category' })).not.toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
  })
})
