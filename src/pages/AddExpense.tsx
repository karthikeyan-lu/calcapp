import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { loadExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

// RVW-6: crypto.randomUUID() needs a secure context (undefined over plain HTTP or
// on older Safari). Fall back to a unique-enough id so submit never throws.
function newExpenseId(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export default function AddExpense() {
  const navigate = useNavigate()

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const expense = { ...draft, id: newExpenseId() }
    saveExpenses([...loadExpenses(), expense])
    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
