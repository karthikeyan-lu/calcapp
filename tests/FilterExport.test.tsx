import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { saveExpenses } from '../src/storage'

type StoredExpense = { id: string; amount: number; category: 'Food' | 'Transport'; date: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

function expenseList() {
  return screen.getByRole('region', { name: /expenses/i })
}

describe('dashboard filter + export', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // RVW-068 — the filter controls are a labelled group.
  it('groups the filter controls under a "Filter" label', () => {
    renderDashboard()

    expect(screen.getByRole('group', { name: 'Filter' })).toBeInTheDocument()
  })

  // TST-012 — REQ-003
  it('restricts the list and the total by month and category', () => {
    const stored: StoredExpense[] = [
      { id: 'd', amount: 50, category: 'Food', date: '2026-12-01' },
      { id: 'n', amount: 7.5, category: 'Transport', date: '2026-11-15' },
    ]
    saveExpenses(stored)

    renderDashboard()

    // default filter = current month (December 2026)
    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 50.00 €')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Month'), { target: { value: 'All' } })
    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(2)

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Transport' } })
    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 7.50 €')).toBeInTheDocument()
  })

  // REQ-003 AC3 (RVW-050/083): a filter that matches nothing is not "no expenses yet".
  it('shows a filter-specific empty state with a way back', () => {
    saveExpenses([{ id: 'd', amount: 50, category: 'Food', date: '2026-12-01' }])

    renderDashboard()
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Transport' } })

    expect(screen.getByText(/no expenses match this filter/i)).toBeInTheDocument()
    expect(screen.queryByText('No expenses yet')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /show all months/i }))
    expect(within(expenseList()).getAllByRole('listitem')).toHaveLength(1)
  })

  // TST-015 — REQ-004 / RVW-073
  it('exports only the filtered rows as CSV (header + rows)', async () => {
    const stored: StoredExpense[] = [
      { id: 'd', amount: 50, category: 'Food', date: '2026-12-01' },
      { id: 'n', amount: 7.5, category: 'Transport', date: '2026-11-15' },
    ]
    saveExpenses(stored)

    let captured = ''
    const createUrl = vi.fn((blob: Blob) => {
      const reader = new FileReader()
      reader.onload = () => {
        captured = String(reader.result)
      }
      reader.readAsText(blob)
      return 'blob:x'
    })
    const revokeUrl = vi.fn()
    // RVW-086: jsdom lacks the methods at runtime but TS declares them, so no @ts-expect-error.
    vi.stubGlobal('URL', { ...URL, createObjectURL: createUrl, revokeObjectURL: revokeUrl })

    renderDashboard()
    fireEvent.click(screen.getByRole('button', { name: /export csv/i }))

    expect(createUrl).toHaveBeenCalledTimes(1)
    await vi.waitFor(() => expect(captured).toContain('amount,category,date\n50,Food,2026-12-01'))
    // the November row is filtered out of the export
    expect(captured).not.toContain('2026-11-15')
    // the object URL is revoked (RVW-048/086 — on the next task, so advance timers)
    vi.runAllTimers()
    expect(revokeUrl).toHaveBeenCalledTimes(1)
  })
})
