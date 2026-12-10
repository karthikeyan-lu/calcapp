import type { Category, ExpenseDraft } from './expense'
import { inMonth } from './money'

export type CategoryTotal = {
  category: Category
  total: number
}

// Totals per category for one calendar month ("YYYY-MM"). Only categories with a
// non-zero spend in that month are returned, in first-seen order. Pure: no React,
// no storage, no side effects (DEC-004 — framework-free derivation module).
export function totalsByCategory(
  expenses: readonly ExpenseDraft[],
  month: string,
): CategoryTotal[] {
  const totals = new Map<Category, number>()

  for (const expense of expenses) {
    if (!inMonth(expense.date, month)) continue
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount)
  }

  return [...totals.entries()].map(([category, total]) => ({ category, total }))
}
