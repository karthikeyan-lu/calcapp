import type { Category, ExpenseDraft } from './expense'
import { inMonth } from './money'

export type CategoryTotal = {
  category: Category
  total: number
}

export type ExpenseFilter = {
  month?: string
  category?: Category
}

// Totals per category, optionally restricted to one calendar month ("YYYY-MM").
// Only categories with a non-zero total are returned, in first-seen order.
// Generic over the element type so callers keep `Expense.id` (RVW-054/084).
// Pure: no React, no storage, no side effects (DEC-004 — framework-free module).
export function totalsByCategory<T extends ExpenseDraft>(
  expenses: readonly T[],
  month?: string,
): CategoryTotal[] {
  const totals = new Map<Category, number>()

  for (const expense of expenses) {
    if (month !== undefined && !inMonth(expense.date, month)) continue
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount)
  }

  return [...totals.entries()].map(([category, total]) => ({ category, total }))
}

// REQ-003: restrict a list of expenses by month and/or category. An unset field
// means "no restriction"; input order is preserved. Generic so the element type
// (e.g. `Expense` carrying `id`) survives (RVW-054/084).
export function filterExpenses<T extends ExpenseDraft>(
  expenses: readonly T[],
  filter: ExpenseFilter,
): T[] {
  return expenses.filter(
    (expense) =>
      (filter.month === undefined || inMonth(expense.date, filter.month)) &&
      (filter.category === undefined || expense.category === filter.category),
  )
}

// RVW-028: a cell whose value would be read as a formula by a spreadsheet is
// prefixed with an apostrophe; cells containing a comma, quote or newline are quoted.
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

// REQ-004: expenses as CSV rows, header first (DES-007).
export function toCsv(expenses: readonly ExpenseDraft[]): string {
  const rows = expenses.map((expense) =>
    [String(expense.amount), expense.category, expense.date].map(csvCell).join(','),
  )
  return ['amount,category,date', ...rows].join('\n') + '\n'
}
