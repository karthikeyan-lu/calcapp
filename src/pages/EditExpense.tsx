import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { loadExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

// DES-005 / REQ-002: a dedicated /edit/:id page that reuses ExpenseForm prefilled.
export default function EditExpense() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  // The list is read once for the prefill, but the row is DERIVED from `id` (RVW-094),
  // so a /edit/e1 -> /edit/e2 change re-resolves it — keeping the sprint-2 RVW-078/089 fix.
  const [expenses] = useState(() => loadExpenses())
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
    // RVW-108: guard a missing route id (Expense.id is optional).
    if (id === undefined) {
      setError('Could not save the change — no expense was selected.')
      return
    }
    // RVW-061/108: apply the edit against the CURRENT stored list, not the mount
    // snapshot. This narrows — it does not fully close — the window against a concurrent
    // writer in another tab (the read and the write below are not atomic).
    const current = loadExpenses()
    if (!current.some((candidate) => candidate.id === id)) {
      setError('Could not save the change — this expense no longer exists.')
      return
    }
    const updated = current.map((candidate) =>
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
      {/* RVW-078/089/094: key by id so a /edit/e1 -> /edit/e2 switch resets the form. */}
      {/* RVW-069: Cancel is a button beside Save, not a detached link below the form. */}
      <ExpenseForm
        key={expense.id}
        initial={expense}
        submitLabel="Save"
        onAdd={handleSave}
        onCancel={() => navigate('/')}
      />
    </main>
  )
}
