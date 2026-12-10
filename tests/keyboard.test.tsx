import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, saveExpenses } from '../src/storage'

// TST-016 — REQ-102: the add and edit forms are operable with the keyboard only.
//
// RVW-097: `setup({ skipClick: true })` stops `type()` from synthesizing a pointer
// click first (its default), and `clear()` only focuses programmatically — so no mouse
// or pointer events are emitted; fields are reached by `tab()`.
//
// RVW-098: REQ-102's "focus is visibly indicated" clause is NOT asserted here — jsdom
// cannot evaluate `:focus-visible` — so this file verifies reachability, typing and
// submit and records the visibility clause as a known, non-verified limit.

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

describe('keyboard-only form operability (REQ-102 / TST-016)', () => {
  beforeEach(() => {
    // Freeze only the clock so "this month" is December 2026; leave setTimeout real
    // so user-event's internal delays keep working.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reaches every add-form control by Tab, in document order', async () => {
    const user = userEvent.setup({ skipClick: true })
    renderAt('/add')

    await user.tab()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Add Expense' })).toHaveFocus()
    await user.tab()
    expect(screen.getByLabelText('Amount')).toHaveFocus()
    await user.tab()
    expect(screen.getByLabelText('Category')).toHaveFocus()
    await user.tab()
    expect(screen.getByLabelText('Date')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Add' })).toHaveFocus()
  })

  it('types values (including the category) and submits the add form with the keyboard only', async () => {
    const user = userEvent.setup({ skipClick: true })
    renderAt('/add')

    await user.tab()
    await user.tab()
    await user.tab()
    expect(screen.getByLabelText('Amount')).toHaveFocus()
    await user.keyboard('12.5')

    await user.tab() // Category
    const category = screen.getByLabelText('Category')
    expect(category).toHaveFocus()
    // RVW-099: change to a non-default category. jsdom cannot simulate native <select>
    // keyboard selection, so selectOptions drives the change event — assert it here.
    await user.selectOptions(category, 'Transport')

    await user.tab() // Date
    expect(screen.getByLabelText('Date')).toHaveFocus()
    await user.keyboard('2026-12-15')

    await user.tab() // Add
    await user.keyboard('{Enter}')

    const saved = loadExpenses()
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ amount: 12.5, category: 'Transport', date: '2026-12-15' })
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
  })

  it('edits and saves the prefilled form with the keyboard only', async () => {
    saveExpenses([{ id: 'e1', amount: 42.5, category: 'Food', date: '2026-12-05' }])
    const user = userEvent.setup({ skipClick: true })
    renderAt('/edit/e1')

    await user.tab()
    await user.tab()
    await user.tab()
    const amount = screen.getByLabelText('Amount')
    expect(amount).toHaveFocus()
    await user.clear(amount)
    await user.keyboard('50')

    await user.tab() // Category
    await user.tab() // Date
    await user.tab() // Save
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(loadExpenses()).toEqual([{ id: 'e1', amount: 50, category: 'Food', date: '2026-12-05' }])
  })
})
