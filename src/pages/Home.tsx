import { useState } from 'react'
import { formatAmount, monthTotal } from '../money'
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
  const total = monthTotal(expenses, month)
  const breakdown = totalsByCategory(expenses, month)
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date))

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
        <section aria-label="By category">
          <h2>By category</h2>
          <ul>
            {breakdown.map((entry) => (
              <li key={entry.category}>
                {entry.category}: {formatAmount(entry.total)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {expenses.length === 0 ? (
        <p>No expenses yet</p>
      ) : (
        <section aria-label="Expenses">
          <h2>Expenses</h2>
          <ul>
            {newestFirst.map((expense) => (
              <li key={expense.id}>
                {formatAmount(expense.amount)} — {expense.category} — {expense.date}{' '}
                <button type="button" onClick={() => handleDelete(expense.id)}>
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
