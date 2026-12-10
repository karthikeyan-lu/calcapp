import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Category, ExpenseDraft } from '../src/expense'
import { totalsByCategory } from '../src/selectors'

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
  it('src/selectors.ts does not import react or react-dom', () => {
    const source = readFileSync(fileURLToPath(new URL('../src/selectors.ts', import.meta.url)), 'utf8')

    expect(source).not.toMatch(/from\s+['"]react['"]/)
    expect(source).not.toMatch(/from\s+['"]react-dom['"]/)
  })
})
