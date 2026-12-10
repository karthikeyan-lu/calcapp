import { StrictMode } from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses } from '../src/storage'

// Render the real routes at /add inside StrictMode: the double render in
// development must not save the expense twice.
function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

describe('add expense flow', () => {
  beforeEach(() => {
    // Freeze the clock so the dashboard's default month filter matches the
    // expense we submit (RVW-10).
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('stores the submitted expense once and shows it on the dashboard', () => {
    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const stored = loadExpenses()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
    })

    // RVW-10: the dashboard list actually shows the new expense.
    const list = screen.getByRole('region', { name: /expenses/i })
    expect(within(list).getByText(/42.50 €/)).toBeInTheDocument()
  })
})
