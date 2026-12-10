---
gse:
  type: design
  sprint: 3
  branch: gse/sprint-03/feat/low-findings
  status: carried                      # system overview carried into sprint 3
  carried_from: 2
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: []
    implements: []
    tested_by: []
    decided_by: []
---

# Design — Sprint 3 (system overview carried over)

> Carried over from sprint 2. Sprint 3 makes no new structural decision; it resolves the
> remaining LOW review findings. The only structural change is the extracted
> `src/download.ts` side-effect helper (RVW-060) and the `Home` filter becoming one
> `{ month, category }` object (RVW-059, aligning the code with DES-006).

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
  Home --> Exp[src/expense.ts]
  Home --> Download[src/download.ts NEW — side-effect helper]
  Home --> Store[src/storage.ts]
  Add --> Store
  Edit --> Store
  Form --> Exp[src/expense.ts]
  Store --> Exp
  Sel --> Exp
  Sel --> Money
```

## Components

| Component | Responsibility | Requirements |
|-----------|----------------|--------------|
| `src/pages/Home.tsx` | Dashboard: month total, per-category breakdown, filter controls, newest-first list, delete, edit link, Export | REQ-001, REQ-003, REQ-004, REQ-102 |
| `src/pages/EditExpense.tsx` *(new)* | Load one expense by `:id`, render `ExpenseForm` prefilled, save and return to `/` | REQ-002, REQ-102 |
| `src/ExpenseForm.tsx` | Labelled amount/category/date fields, validation, `onAdd` callback — reused for edit with optional `initial` / `submitLabel` props (RVW-057) | REQ-002, REQ-102 |
| `src/selectors.ts` *(new)* | Pure derivations: `totalsByCategory`, `filterExpenses`, `toCsv` | REQ-001, REQ-003, REQ-004, REQ-101, REQ-104 |
| `src/download.ts` *(new, RVW-060)* | `downloadText` / `downloadCsv`: Blob + object-URL download side-effect, extracted out of `Home` | REQ-004 |
| `src/storage.ts` | `loadExpenses` / `saveExpenses` over `localStorage`; validation on load | REQ-103 |
| `src/expense.ts`, `src/money.ts` | Expense model + validation; amount formatting + month total | REQ-001 |

## Interface Contracts

```
selectors.totalsByCategory<T extends ExpenseDraft>(expenses: readonly T[], month?: string): { category: Category; total: number }[]   // RVW-056: month optional (unset = all months)
  - pure; month = "YYYY-MM"; returns only categories with a non-zero total (REQ-001 AC3)
  - errors: none; empty input → []
  - side effects: none

selectors.filterExpenses<T extends ExpenseDraft>(expenses: readonly T[], filter: { month?: string; category?: Category }): T[]   // RVW-054/084: generic over the element type
  - pure; an unset field means "no restriction"; preserves input order (newest-first)
  - errors: none
  - side effects: none

selectors.toCsv(expenses: readonly ExpenseDraft[]): string
  - pure; returns "amount,category,date\n" + one line per expense (ISO date), **LF-terminated** (RVW-055/091)
  - errors: none; empty input → header line only (REQ-004 AC3)
  - side effects: none

storage.loadExpenses(): Expense[]
  - never throws; missing key / non-array / invalid rows → filtered valid list (REQ-103)
storage.saveExpenses(expenses: readonly Expense[]): boolean   // RVW-047/087: false when the write failed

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

No new **runtime** dependencies. React 19 + React Router 7 + TypeScript (strict) + Vite 7 +
Vitest / Testing Library, as pinned in `package.json`. CSV is generated by hand
in `selectors.ts` (no library); download uses a Blob + object URL.

**Sprint 3 (RVW-107):** one **dev-only** test dependency, `@testing-library/user-event`
(DEC-009), added to verify REQ-102's keyboard-only operability as its measurement specifies.
It is not shipped in the app bundle.

## Design Decisions — Sprint 2

These implement the contracts deferred at DEC-005; the structural choices were made in sprint 1.

### DES-005 — Edit flow: dedicated `/edit/:id` page
New `src/pages/EditExpense.tsx` loads one expense by `:id`, renders `ExpenseForm` prefilled, saves
back to storage and returns to `/`. Route added in `src/App.tsx`. Source: DEC-003. Traces: REQ-002.

### DES-006 — Filter state is ephemeral component state
`Home` holds the active filter (`{ month, category }`) in `useState`; `selectors.filterExpenses`
applies it; no storage key. Source: OQ-003/DES-003. Traces: REQ-003.

### DES-007 — CSV export format
`selectors.toCsv(filteredExpenses)` emits `amount,category,date` (comma-delimited, ISO dates),
honouring the active filter; cells neutralise leading `= + - @` (RVW-028). Download via a Blob +
object URL. Source: OQ-002/DES-004. Traces: REQ-004.

### DES-008 — Extend the framework-free `src/selectors.ts`
Add `filterExpenses` and `toCsv` next to `totalsByCategory` (same module, still no React import —
DEC-004); TST-007's policy guard must keep passing. Traces: REQ-003, REQ-004.
