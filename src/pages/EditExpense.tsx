import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { loadExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

// DES-005 / REQ-002: a dedicated /edit/:id page that reuses ExpenseForm prefilled.
export default function EditExpense() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [expenses] = useState(() => loadExpenses())
  const expense = useMemo(() => expenses.find((candidate) => candidate.id === id), [expenses, id])

  if (expense === undefined) {
    return (
      <main className="app">
        <h1>Edit Expense</h1>
        <p>Expense not found</p>
        <Link to="/">Back to dashboard</Link>
      </main>
    )
  }

  function handleSave(draft: ExpenseDraft) {
    const updated = expenses.map((candidate) =>
      candidate.id === id ? { ...draft, id: candidate.id } : candidate,
    )
    saveExpenses(updated)
    navigate('/')
  }

  return (
    <main className="app">
      <h1>Edit Expense</h1>
      <ExpenseForm initial={expense} submitLabel="Save" onAdd={handleSave} />
      <p>
        <Link to="/">Cancel</Link>
      </p>
    </main>
  )
}
