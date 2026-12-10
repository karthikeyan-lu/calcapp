import { Link } from 'react-router'
import { useMemo, useState } from 'react'
import { formatAmount } from '../money'
import { filterExpenses, toCsv, totalsByCategory } from '../selectors'
import { CATEGORIES, isCategory } from '../expense'
import { downloadCsv } from '../download'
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

// DES-006 (RVW-059): the active filter is one `{ month, category }` object, exactly
// as the design describes — not two independent scalars. "All" is the neutral value.
type Filter = { month: string; category: string }

function initialFilter(): Filter {
  return { month: currentMonth(), category: ALL }
}

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())
  // DES-006 (REQ-003): ephemeral filter, reset on reload. Default = current month
  // and all categories, which keeps the v0.1 "this month" view.
  const [filter, setFilter] = useState<Filter>(initialFilter)

  const months = useMemo(
    // include the active filter month so a selected month never vanishes from the
    // options after a delete (RVW-052)
    () =>
      [...new Set([currentMonth(), filter.month === ALL ? '' : filter.month, ...expenses.map((e) => e.date.slice(0, 7))])]
        .filter((month) => month !== '')
        .sort(),
    [expenses, filter.month],
  )

  // One filtered view feeds the list, the breakdown, the total and the export.
  const filtered = useMemo(
    () =>
      filterExpenses(expenses, {
        month: filter.month === ALL ? undefined : filter.month,
        // RVW-079: guard the select value with `isCategory` instead of an unchecked cast.
        category: isCategory(filter.category) ? filter.category : undefined,
      }),
    [expenses, filter],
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

  // DES-007 (REQ-004): download the filtered rows as CSV (RVW-060 — side-effect in download.ts).
  function handleExport() {
    downloadCsv(toCsv(filtered), 'expenses.csv')
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      <h2>
        {filter.month === ALL
          ? 'All months'
          : filter.month === currentMonth()
            ? `This month — ${monthLabel(filter.month)}`
            : monthLabel(filter.month)}
        {filter.category !== ALL ? ` — ${filter.category}` : ''}
      </h2>
      <p>Total: {formatAmount(total)}</p>

      <div className="filters">
        {/* RVW-068: the filter controls are a labelled group, not loose selects. */}
        <fieldset className="filter-controls">
          <legend>Filter</legend>
          <label>
            Month
            <select
              value={filter.month}
              onChange={(event) => setFilter({ ...filter, month: event.target.value })}
            >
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
            <select
              value={filter.category}
              onChange={(event) => setFilter({ ...filter, category: event.target.value })}
            >
              <option value={ALL}>All</option>
              {CATEGORIES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </fieldset>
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
            <button type="button" onClick={() => setFilter({ month: ALL, category: ALL })}>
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
