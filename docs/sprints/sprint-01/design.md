---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-003, PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-003, DEC-004]
---

# Design — Sprint 1

Scope: CalcApp **v0.2** increment — per-category totals, edit an expense, filter by
month/category, CSV export (REQ-001..004) — plus their quality requirements
(REQ-101..104). The v0.1 system (add / list / month total / delete / persistence)
is unchanged and carried as the baseline.

> **Deferred this sprint (DEC-005):** the `filterExpenses` / `toCsv` interfaces (DES-002), the
> `/edit/:id` route and the `EditExpense` component are targets for the sprint that implements
> REQ-002/003/004; `src/selectors.ts` ships only `totalsByCategory` in sprint 1.

## Architecture Overview

CalcApp is a client-only React 19 single-page app. There is no server, no account and
no network call; `localStorage` is the single source of truth. The v0.2 increment keeps
this shape and adds:

- a **framework-free derivation layer** (`src/selectors.ts`) holding the pure logic for
  per-category totals, filtering and CSV generation — unit-testable without rendering;
- a **new edit route** (`/edit/:id`) that reuses the existing `ExpenseForm`;
- **dashboard additions**: a per-category breakdown, filter controls, and an Export button.

Dependencies flow one way: pages → selectors/domain modules → storage. Domain modules
never import React.

## Component Diagram

```mermaid
graph TD
  App[src/App.tsx — routes] --> Home[src/pages/Home.tsx — dashboard]
  App --> Add[src/pages/AddExpense.tsx — /add]
  App --> Edit[src/pages/EditExpense.tsx — /edit/:id NEW]
  Home --> Form[src/ExpenseForm.tsx]
  Add --> Form
  Edit --> Form
  Home --> Sel[src/selectors.ts NEW — pure]
  Home --> Money[src/money.ts]
  Home --> Store[src/storage.ts]
  Add --> Store
  Edit --> Store
  Form --> Exp[src/expense.ts]
  Store --> Exp
  Sel --> Exp
```

## Components

| Component | Responsibility | Requirements |
|-----------|----------------|--------------|
| `src/pages/Home.tsx` | Dashboard: month total, per-category breakdown, filter controls, newest-first list, delete, edit link, Export | REQ-001, REQ-003, REQ-004, REQ-102 |
| `src/pages/EditExpense.tsx` *(new)* | Load one expense by `:id`, render `ExpenseForm` prefilled, save and return to `/` | REQ-002, REQ-102 |
| `src/ExpenseForm.tsx` | Labelled amount/category/date fields, validation, `onAdd` callback — reused unchanged for edit | REQ-002, REQ-102 |
| `src/selectors.ts` *(new)* | Pure derivations: `totalsByCategory`, `filterExpenses`, `toCsv` | REQ-001, REQ-003, REQ-004, REQ-101, REQ-104 |
| `src/storage.ts` | `loadExpenses` / `saveExpenses` over `localStorage`; validation on load | REQ-103 |
| `src/expense.ts`, `src/money.ts` | Expense model + validation; amount formatting + month total | REQ-001 |

## Interface Contracts

```
selectors.totalsByCategory(expenses: Expense[], month: string): { category: Category; total: number }[]
  - pure; month = "YYYY-MM"; returns only categories with a non-zero total (REQ-001 AC3)
  - errors: none; empty input → []
  - side effects: none

selectors.filterExpenses(expenses: Expense[], filter: { month?: string; category?: Category }): Expense[]
  - pure; an unset field means "no restriction"; preserves input order (newest-first)
  - errors: none
  - side effects: none

selectors.toCsv(expenses: Expense[]): string
  - pure; returns "amount,category,date\n" + one line per expense (ISO date), CRLF-terminated
  - errors: none; empty input → header line only (REQ-004 AC3)
  - side effects: none

storage.loadExpenses(): Expense[]
  - never throws; missing key / non-array / invalid rows → filtered valid list (REQ-103)
storage.saveExpenses(expenses: Expense[]): void

expense.validateExpense(draft): { ok: true } | { ok: false; field: "amount"|"category"|"date"; message: string }
```

## Data Model

`Expense` (unchanged): `{ id?: string; amount: number; category: Category; date: string }`
where `Category ∈ { Food, Transport, Housing, Leisure, Other }` and `date` is `YYYY-MM-DD`.
Persistence: `localStorage` key `calcapp.expenses`, an array of `Expense`. No schema change
in v0.2 — edit rewrites the same shape; the filter and CSV are derived, never stored.

## Shared State

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `expenses` | Home, AddExpense, EditExpense | `localStorage` key `calcapp.expenses` via `storage.ts`; re-read on mount | Single source of truth shared by all pages | REQ-002, REQ-103 |
| `active_filter` | Home (list + Export button) | React component state (`useState`) — ephemeral, reset on reload | The list and the export must agree on the same filter | REQ-003, REQ-004 |

## Technology Choices

No new dependencies. React 19 + React Router 7 + TypeScript (strict) + Vite 7 +
Vitest / Testing Library, as pinned in `package.json`. CSV is generated by hand
in `selectors.ts` (no library); download uses a Blob + object URL.

## Design Decisions

### DES-001 — Edit flow uses a dedicated `/edit/:id` route
Reuses `ExpenseForm` prefilled from `storage`; on save, update the matching expense and
navigate to `/`. Source decision: **DEC-003** (resolves OQ-001). Traces: REQ-002.

### DES-002 — Framework-free derivation module `src/selectors.ts`
`totalsByCategory`, `filterExpenses`, `toCsv` are pure functions with no React import,
unit-tested directly. Pages stay thin and render selectors' output. Source decision:
**DEC-004**. Traces: REQ-001, REQ-003, REQ-004, REQ-101, REQ-104.

### DES-003 — Filter state is ephemeral component state
Held in `Home` with `useState`; not persisted. Resolves OQ-003. Traces: REQ-003.

### DES-004 — CSV export format
Columns `amount,category,date`, comma delimiter, ISO dates; the export applies
`filterExpenses` first so it honours the active filter. Resolves OQ-002. Traces: REQ-004.

## Security Notes

Single-user, offline, no server, no accounts, no secrets — the trust boundary is the
`localStorage` read, which is already validated on load (`storage.ts`, REQ-103). No new
attack surface is introduced by v0.2; the CSV export writes a local file only.

## Inform-tier Decisions

*(Agent choices made during DESIGN that were individually low-stakes; accepted as-is.)*

- Mermaid used for the component diagram (over ASCII) — readability in editors.
- Interface functions return plain values; `validateExpense` returns a result object rather than throwing — no exceptions across module boundaries.
- CSV generated by hand (no dependency) — avoids a library for a ~15-line function.
- `date` kept as an ISO `YYYY-MM-DD` string, not a `Date` object — sortable and JSON-safe.
- Selectors compare months as string prefixes (`date.startsWith(month)`) — no date library needed.
