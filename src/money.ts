import type { ExpenseDraft } from './expense'

export function formatAmount(amount: number): string {
  return `${amount.toFixed(2)} €`
}

// One "belongs to this month" rule, shared by monthTotal and selectors.totalsByCategory
// so the two cannot drift (RVW-022). `month` is "YYYY-MM".
export function inMonth(date: string, month: string): boolean {
  return date.slice(0, 7) === month
}

export function monthTotal(expenses: readonly ExpenseDraft[], month: string): number {
  return expenses
    .filter((expense) => inMonth(expense.date, month))
    .reduce((total, expense) => total + expense.amount, 0)
}
