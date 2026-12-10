import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { Category, ExpenseDraft } from '../src/expense'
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
    expect(within(block).getByText('Food')).toBeInTheDocument()
    expect(within(block).getByText('50.00 €')).toBeInTheDocument()
    expect(within(block).getByText('Transport')).toBeInTheDocument()
    expect(within(block).getByText('7.50 €')).toBeInTheDocument()
    // last month's expenses are not counted in the breakdown
    expect(within(block).getAllByRole('listitem')).toHaveLength(2)
  })

  // TST-006 — REQ-001 (e2e flow: open the dashboard, add an expense, the breakdown updates)
  it('updates the breakdown after adding an expense', () => {
    saveExpenses([{ id: 'f1', amount: 42.5, category: 'Food', date: '2026-12-01' }])
    renderDashboard()
    expect(within(screen.getByRole('region', { name: 'By category' })).getByText('42.50 €')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Add Expense' }))
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '7.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-12-02' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    // back on the dashboard, the Food line reflects the new expense
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'By category' })).getByText('50.00 €')).toBeInTheDocument()
  })

  // TST-006 (boundary) — the empty-state case: no breakdown when nothing this month
  it('shows no breakdown when nothing was spent this month', () => {
    saveExpenses([{ id: 'old', amount: 99, category: 'Food', date: '2026-11-15' }])

    renderDashboard()

    expect(screen.queryByRole('region', { name: 'By category' })).not.toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
  })
})

// Diagnostic (non-gating) — dashboard render time for 1,000 expenses. jsdom's DOM
// cost dominates and is not REQ-101's "reference machine", so the elapsed time is
// logged rather than asserted. REQ-101 itself is verified by the pure derivation
// test in tests/selectors.test.ts (reclassified at FIX — DEC-006).
describe('dashboard render diagnostic (1,000 expenses)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders 1,000 expenses (render time logged, not asserted)', () => {
    const categories: Category[] = ['Food', 'Transport', 'Housing', 'Leisure', 'Other']
    const expenses: StoredExpense[] = []
    for (let i = 0; i < 1000; i += 1) {
      // all in the current month, so the default filter shows the whole 1,000
      const day = String((i % 28) + 1).padStart(2, '0')
      expenses.push({ id: `e${i}`, amount: 1 + (i % 50), category: categories[i % categories.length], date: `2026-12-${day}` })
    }
    saveExpenses(expenses)

    const start = performance.now()
    renderDashboard()
    const elapsed = performance.now() - start

    console.info(`[diagnostic] jsdom render of 1,000 expenses: ${elapsed.toFixed(1)} ms`)
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(1000)
  })
})
