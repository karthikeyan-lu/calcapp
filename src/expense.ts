export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Leisure', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

export type ExpenseDraft = {
  amount: number
  category: Category
  date: string
}

export type ExpenseInput = {
  amount: number | string
  category: string
  date: string
}

export type ExpenseField = 'amount' | 'category' | 'date'

export type ValidationResult =
  | { ok: true; value: ExpenseDraft }
  | { ok: false; field: ExpenseField; message: string }

// Shared with src/storage.ts, so reading back what we stored applies the same
// category rule as accepting it in the form.
export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

// One ISO-date predicate, shared with src/storage.ts so the read and write
// boundaries apply the same rule (RVW-015): a value that would be accepted by the
// form must also be accepted on load, and vice versa.
export function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

export function validateExpense(input: ExpenseInput): ValidationResult {
  const amount = typeof input.amount === 'string' ? Number(input.amount) : input.amount

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, field: 'amount', message: 'Amount must be a positive number' }
  }

  if (!isCategory(input.category)) {
    return { ok: false, field: 'category', message: 'Category is required' }
  }

  // RVW-3 / RVW-4 / RVW-015: trim the date and require an ISO calendar date, using the
  // shared isIsoDate predicate so the read guard in src/storage.ts cannot drift from it.
  const date = input.date.trim()
  if (date === '') {
    return { ok: false, field: 'date', message: 'Date is required' }
  }

  if (!isIsoDate(date)) {
    return { ok: false, field: 'date', message: 'Date must be YYYY-MM-DD' }
  }

  // RVW-027: isIsoDate checks the shape only; this rejects calendar-invalid dates
  // (e.g. 2026-02-31, 2026-13-45) by round-tripping through Date.
  const parsed = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return { ok: false, field: 'date', message: 'Date is not a valid calendar date' }
  }

  return { ok: true, value: { amount, category: input.category, date } }
}
