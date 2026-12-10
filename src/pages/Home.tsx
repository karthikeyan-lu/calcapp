import { Link } from 'react-router'
import { useMemo, useState } from 'react'
import { formatAmount } from '../money'
import { filterExpenses, toCsv, totalsByCategory } from '../selectors'
import { CATEGORIES } from '../expense'
import type { Category } from '../expense'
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

function monthLabel(month: string): string {
  const [year, monthNumber] = month.split('-')
  return `${MONTHS[Number(monthNumber) - 1]} ${year}`
}

const ALL = 'All'

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())
  // DES-006 (REQ-003): ephemeral filters, reset on reload. Default = current month
  // and all categories, which keeps the v0.1 "this month" view.
  const [monthFilter, setMonthFilter] = useState<string>(() => currentMonth())
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL)

  const months = useMemo(
    // include the active filter month so a selected month never vanishes from the
    // options after a delete (RVW-052)
    () =>
      [...new Set([currentMonth(), monthFilter === ALL ? '' : monthFilter, ...expenses.map((e) => e.date.slice(0, 7))])]
        .filter((month) => month !== '')
        .sort(),
    [expenses, monthFilter],
  )

  // One filtered view feeds the list, the breakdown, the total and the export.
  const filtered = useMemo(
    () =>
      filterExpenses(expenses, {
        month: monthFilter === ALL ? undefined : monthFilter,
        category: categoryFilter === ALL ? undefined : (categoryFilter as Category),
      }),
    [expenses, monthFilter, categoryFilter],
  )
  const breakdown = useMemo(() => totalsByCategory(filtered), [filtered])
  const total = useMemo(() => breakdown.reduce((sum, entry) => sum + entry.total, 0), [breakdown])
  const newestFirst = useMemo(
    () => [...filtered].sort((a, b) => b.date.localeCompare(a.date)),
    [filtered],
  )

  function handleDelete(id: string | undefined) {
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    const remaining = expenses.filter((expense) => expense.id !== id)
    saveExpenses(remaining)
    setExpenses(remaining)
  }

  // DES-007 (REQ-004): download the filtered rows as CSV.
  function handleExport() {
    const blob = new Blob([toCsv(filtered)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'expenses.csv'
    // RVW-048/086: attach before clicking, and revoke on the next task — some
    // browsers start the download asynchronously and a synchronous revoke aborts it.
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <h2>
        {monthFilter === ALL
          ? 'All months'
          : monthFilter === currentMonth()
            ? `This month — ${monthLabel(monthFilter)}`
            : monthLabel(monthFilter)}
        {categoryFilter !== ALL ? ` — ${categoryFilter}` : ''}
      </h2>
      <p>Total: {formatAmount(total)}</p>

      <div className="filters">
        <label>
          Month
          <select value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)}>
            <option value={ALL}>All months</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {monthLabel(month)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value={ALL}>All</option>
            {CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={handleExport}>
          Export CSV
        </button>
        <span className="export-note">— exports the {filtered.length} filtered row(s)</span>
      </div>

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

      {filtered.length === 0 ? (
        expenses.length === 0 ? (
          <p>No expenses yet</p>
        ) : (
          <p>
            No expenses match this filter.{' '}
            <button
              type="button"
              onClick={() => {
                setMonthFilter(ALL)
                setCategoryFilter(ALL)
              }}
            >
              Show all months
            </button>
          </p>
        )
      ) : (
        <section aria-labelledby="expenses-heading">
          <h2 id="expenses-heading">Expenses (newest first)</h2>
          <ul>
            {newestFirst.map((expense, index) => (
              <li key={expense.id ?? `${expense.date}-${index}`}>
                {formatAmount(expense.amount)} — {expense.category} — {expense.date}{' '}
                {expense.id !== undefined ? (
                  <Link
                    to={`/edit/${expense.id}`}
                    aria-label={`Edit ${expense.category} expense of ${formatAmount(expense.amount)} on ${expense.date}`}
                  >
                    Edit
                  </Link>
                ) : null}{' '}
                <button
                  type="button"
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
