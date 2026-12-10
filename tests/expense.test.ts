import { CATEGORIES, validateExpense } from '../src/expense'

describe('CATEGORIES', () => {
  it('is the fixed list from the plan', () => {
    expect(CATEGORIES).toEqual(['Food', 'Transport', 'Housing', 'Leisure', 'Other'])
  })
})

describe('validateExpense', () => {
  it('accepts a valid expense', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it('normalises an amount given as a string', () => {
    const result = validateExpense({ amount: '42.5', category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it.each([0, -1, 'abc'])('rejects the amount %j', (amount) => {
    const result = validateExpense({ amount, category: 'Food', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })

  it('rejects an empty category', () => {
    const result = validateExpense({ amount: 42.5, category: '', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects a category outside the fixed list', () => {
    const result = validateExpense({ amount: 42.5, category: 'Rent', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects an empty date', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/date/i)
  })

  it('reports the first offending field, amount before category', () => {
    const result = validateExpense({ amount: 0, category: '', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })
})

// RVW-3 — the date was checked trimmed but returned untrimmed, so " 2026-11-10 "
// was stored and then silently dropped from the monthly total by date.slice(0, 7).
describe('RVW-3 — the date is normalised', () => {
  it('trims the date before returning it', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: ' 2026-11-10 ' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })
})

// RVW-4 — the date was only checked for emptiness; a non-ISO date reached storage
// and was silently dropped from the total.
describe('RVW-4 — the date must be an ISO calendar date', () => {
  it.each(['10/11/2026', '2026-1-1', '2026/11/10', 'tomorrow'])(
    'rejects the non-ISO date %j',
    (date) => {
      const result = validateExpense({ amount: 42.5, category: 'Food', date })

      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.field).toBe('date')
    },
  )
})

// RVW-027 — iso-shaped but impossible calendar dates must also be rejected.
describe('RVW-27 — the date must be a real calendar date', () => {
  it.each(['2026-13-45', '2026-02-31', '2026-00-10'])('rejects %j', (date) => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.field).toBe('date')
  })

  it('accepts a real leap-day date', () => {
    expect(validateExpense({ amount: 1, category: 'Food', date: '2028-02-29' }).ok).toBe(true)
  })
})
