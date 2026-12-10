import { useState } from 'react'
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
  const [error, setError] = useState('')

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const expense = { ...draft, id: newExpenseId() }
    // RVW-014/036: a failed write used to look like success and the expense vanished.
    // Tell the user and keep the form instead of navigating away from lost data.
    if (!saveExpenses([...loadExpenses(), expense])) {
      setError('Could not save the expense — this browser cannot store data right now.')
      return
    }
    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {error !== '' ? <p role="alert">{error}</p> : null}
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
