import { isCategory, isIsoDate } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3), and the read
// guard mirrors the write contract rather than inventing a stricter one.
export type Expense = ExpenseDraft & { id?: string }

// Mirrors the rules validateExpense applies on the way in — same category rule and
// the same shared isIsoDate date rule (RVW-015). The dashboard spreads, sorts and
// formats whatever comes back, so a row it cannot handle is dropped instead of
// being passed on to crash the render.
function isStoredExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false

  const expense = value as Record<string, unknown>

  return (
    (expense.id === undefined || (typeof expense.id === 'string' && expense.id !== '')) &&
    typeof expense.amount === 'number' &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    isCategory(expense.category) &&
    isIsoDate(expense.date)
  )
}

// RVW-5 + RVW-014/036: storage can be unavailable (quota exceeded, private mode,
// blocked cookies). The operation must not throw AND must not pretend success:
// it returns whether the write actually happened, so the caller can tell the user
// instead of silently losing the expense.
export function saveExpenses(expenses: readonly ExpenseDraft[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    return true
  } catch {
    return false
  }
}

export function loadExpenses(): Expense[] {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return []
  }
  if (raw === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }

  if (!Array.isArray(parsed)) return []

  return parsed.filter(isStoredExpense)
}