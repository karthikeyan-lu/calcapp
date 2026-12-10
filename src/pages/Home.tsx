import { useMemo, useState } from 'react'
import { formatAmount } from '../money'
import { totalsByCategory } from '../selectors'
import { loadExpenses, saveExpenses } from '../storage'
import type { Expense } from '../storage'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// RVW-021: label the period so the month total is distinguishable from the
// per-category amounts below it (plain lookup — no Intl, matching src/money.ts).
function monthLabel(month: string): string {
  const [year, monthNumber] = month.split('-')
  return `${MONTHS[Number(monthNumber) - 1]} ${year}`
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())
  const month = currentMonth()
  // Derive the total and the breakdown from one computation, so they can never
  // disagree and the work is not repeated per render (RVW-023).
  const breakdown = useMemo(() => totalsByCategory(expenses, month), [expenses, month])
  const total = useMemo(() => breakdown.reduce((sum, entry) => sum + entry.total, 0), [breakdown])
  const newestFirst = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
    [expenses],
  )

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    const remaining = expenses.filter((expense) => expense.id !== id)
    saveExpenses(remaining)
    setExpenses(remaining)
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <h2>This month — {monthLabel(month)}</h2>
      <p>Total: {formatAmount(total)}</p>
      {breakdown.length > 0 ? (
        <section aria-labelledby="by-category-heading">
          <h2 id="by-category-heading">By category</h2>
          <ul className="category-totals">
            {breakdown.map((entry) => (
              <li key={entry.category} className="category-total">
                <span>{entry.category}</span>
                <span className="amount">{formatAmount(entry.total)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {expenses.length === 0 ? (
        <p>No expenses yet</p>
      ) : (
        <section aria-labelledby="expenses-heading">
          <h2 id="expenses-heading">Expenses (newest first)</h2>
          <ul>
            {newestFirst.map((expense, index) => (
              // RVW-024: a stored row may carry no id — fall back to a stable key.
              <li key={expense.id ?? `${expense.date}-${index}`}>
                {formatAmount(expense.amount)} — {expense.category} — {expense.date}{' '}
                <button
                  type="button"
                  // RVW-034: distinguish each row's Delete for keyboard/screen-reader users.
                  aria-label={`Delete ${expense.category} expense of ${formatAmount(expense.amount)} on ${expense.date}`}
                  onClick={() => handleDelete(expense.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
