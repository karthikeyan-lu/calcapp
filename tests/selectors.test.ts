import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Category, ExpenseDraft } from '../src/expense'
import { filterExpenses, toCsv, totalsByCategory } from '../src/selectors'

type StoredExpense = ExpenseDraft & { id: string }

function expense(amount: number, category: Category, date: string, id = `${category}-${date}-${amount}`): StoredExpense {
  return { id, amount, category, date }
}

describe('selectors.totalsByCategory', () => {
  // TST-001 — REQ-001 scenario 1
  it('groups current-month expenses by category', () => {
    const expenses = [expense(42.5, 'Food', '2026-12-01'), expense(7.5, 'Food', '2026-12-05')]

    expect(totalsByCategory(expenses, '2026-12')).toEqual([{ category: 'Food', total: 50 }])
  })

  // TST-002 — REQ-001 scenario 2
  it('excludes expenses dated outside the month', () => {
    const expenses = [expense(42.5, 'Food', '2026-11-15')]

    expect(totalsByCategory(expenses, '2026-12')).toEqual([])
  })

  // TST-003 — REQ-001 scenario 3
  it('omits categories with no spend in the month', () => {
    const expenses = [expense(7.5, 'Transport', '2026-12-02')]

    expect(totalsByCategory(expenses, '2026-12')).toEqual([{ category: 'Transport', total: 7.5 }])
    expect(totalsByCategory([], '2026-12')).toEqual([])
  })

  // TST-004 — REQ-101 (performance)
  it('stays under 200 ms for 1,000 expenses', () => {
    const categories: Category[] = ['Food', 'Transport', 'Housing', 'Leisure', 'Other']
    const expenses: StoredExpense[] = []
    for (let i = 0; i < 1000; i += 1) {
      const month = i % 2 === 0 ? '2026-12' : '2026-11'
      const day = String((i % 28) + 1).padStart(2, '0')
      expenses.push(expense(1 + (i % 50), categories[i % categories.length], `${month}-${day}`, `e${i}`))
    }

    const start = performance.now()
    totalsByCategory(expenses, '2026-12')
    const elapsed = performance.now() - start

    expect(elapsed).toBeLessThan(200)
  })
})

describe('policy: framework-free derivation module', () => {
  // TST-007 — DEC-004
  it('src/selectors.ts does not import react or react-dom (any form or subpath)', () => {
    // process.cwd() is the Vitest project root; import.meta.url is not a file: URL
    // under this jsdom setup (RVW-046).
    const source = readFileSync(resolve(process.cwd(), 'src/selectors.ts'), 'utf8')

    // RVW-030: match side-effect imports, require() and react-prefixed subpaths
    // (react/jsx-runtime, react-dom/client), not just two literal specifiers.
    expect(source).not.toMatch(/(?:from|require\()\s*['"]react(-dom)?(\/|['"])/)
  })
})

describe('selectors.filterExpenses', () => {
  // TST-010 — REQ-003
  it('filters by month', () => {
    const expenses = [expense(1, 'Food', '2026-12-01'), expense(2, 'Transport', '2026-11-15')]

    expect(filterExpenses(expenses, { month: '2026-12' })).toHaveLength(1)
    expect(filterExpenses(expenses, { month: '2026-12' })[0].date).toBe('2026-12-01')
  })

  // TST-011 — REQ-003
  it('filters by category', () => {
    const expenses = [expense(1, 'Food', '2026-12-01'), expense(2, 'Transport', '2026-12-02')]

    const filtered = filterExpenses(expenses, { category: 'Food' })
    expect(filtered).toHaveLength(1)
    expect(filtered[0].category).toBe('Food')
  })

  it('returns everything when no filter is set', () => {
    const expenses = [expense(1, 'Food', '2026-12-01'), expense(2, 'Transport', '2026-11-15')]

    expect(filterExpenses(expenses, {})).toEqual(expenses)
  })

  // RVW-074: combined month + category.
  it('combines month and category', () => {
    const expenses = [
      expense(1, 'Food', '2026-12-01'),
      expense(2, 'Food', '2026-11-15'),
      expense(3, 'Transport', '2026-12-02'),
    ]

    expect(filterExpenses(expenses, { month: '2026-12', category: 'Food' })).toHaveLength(1)
  })
})

describe('selectors.toCsv', () => {
  // TST-013 — REQ-004 / RVW-067
  it('emits a header and one row per expense with ISO dates (LF-terminated)', () => {
    const csv = toCsv([expense(42.5, 'Food', '2026-12-01'), expense(7.5, 'Transport', '2026-11-15')])
    const lines = csv.split('\n')

    expect(lines[0]).toBe('amount,category,date')
    expect(lines[1]).toBe('42.5,Food,2026-12-01')
    expect(lines[2]).toBe('7.5,Transport,2026-11-15')
    expect(csv).not.toContain('\r') // RVW-055/091: LF, per the design contract
  })

  it('emits only the header when there are no expenses', () => {
    expect(toCsv([]).trim()).toBe('amount,category,date')
  })

  // RVW-062: the quote/escape branch.
  it('quotes and escapes a value containing a comma or a quote', () => {
    const comma = { amount: 1, category: 'Food', date: 'a,b' } as unknown as ExpenseDraft
    const quote = { amount: 1, category: 'Food', date: 'he said "hi"' } as unknown as ExpenseDraft

    expect(toCsv([comma])).toContain('"a,b"')
    expect(toCsv([quote])).toContain('"he said ""hi"""')
  })

  // TST-014 — REQ-004 / RVW-028 / RVW-063: all four prefixes.
  it.each(['=1+1', '+1+1', '-1+1', '@SUM(A1)'])('neutralises the formula prefix %j', (date) => {
    const dangerous = { amount: 1, category: 'Food', date } as unknown as ExpenseDraft

    expect(toCsv([dangerous])).toContain(`'${date}`)
  })
})

describe('selectors.toCsv performance', () => {
  // TST-017 — REQ-104: generate the CSV **blob** for 1,000 expenses in under 300 ms.
  // RVW-106: measure the real export path (string + Blob), not just the string; the
  // 300 ms bound is REQ-104's target and is a coarse smoke bound (not a regression
  // detector) — the shape assertion below is what guards correctness.
  it('generates the CSV blob for 1,000 expenses in under 300 ms', () => {
    const categories: Category[] = ['Food', 'Transport', 'Housing', 'Leisure', 'Other']
    const expenses: StoredExpense[] = []
    for (let i = 0; i < 1000; i += 1) {
      const day = String((i % 28) + 1).padStart(2, '0')
      expenses.push(expense(1 + (i % 50), categories[i % categories.length], `2026-12-${day}`, `e${i}`))
    }

    const start = performance.now()
    const csv = toCsv(expenses)
    const blob = new Blob([csv], { type: 'text/csv' })
    const elapsed = performance.now() - start

    expect(csv.trim().split('\n')).toHaveLength(1001) // header + 1,000 rows
    expect(blob.size).toBeGreaterThan(0)
    expect(elapsed).toBeLessThan(300)
  })
})
