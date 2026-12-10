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
  const [error, setError] = useState('')
  const expense = useMemo(() => expenses.find((candidate) => candidate.id === id), [expenses, id])

  if (expense === undefined) {
    return (
      <main className="app">
        <h1>Edit Expense</h1>
        <p role="status">This expense could not be found — it may have been deleted.</p>
        <Link to="/">Back to dashboard</Link>
      </main>
    )
  }

  function handleSave(draft: ExpenseDraft) {
    const updated = expenses.map((candidate) =>
      candidate.id === id ? { ...draft, id: candidate.id } : candidate,
    )
    // RVW-047/087: never report success on a failed write (quota / private mode).
    if (!saveExpenses(updated)) {
      setError('Could not save the change — this browser cannot store data right now.')
      return
    }
    navigate('/')
  }

  return (
    <main className="app">
      <h1>Edit Expense</h1>
      {error !== '' ? <p role="alert">{error}</p> : null}
      {/* RVW-078/089: key by id so a /edit/e1 -> /edit/e2 switch resets the form. */}
      <ExpenseForm key={expense.id} initial={expense} submitLabel="Save" onAdd={handleSave} />
      <p>
        <Link to="/">Cancel</Link>
      </p>
    </main>
  )
}
