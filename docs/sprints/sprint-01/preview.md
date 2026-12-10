---
gse:
  type: preview
  sprint: 1
  branch: gse/sprint-01/integration
  preview_variant: static
  scaffold_path: ""
  traces:
    derives_from: [REQ-001, REQ-101, DES-002, DEC-004]
    implements: [REQ-001]
  status: approved
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Preview — Sprint 1

> Visual / structural preview produced before code (`preview_variant: static`).
> Only the sprint's user-visible task is previewed — **TASK-005, per-category totals (REQ-001)**.
> The other v0.2 capabilities (edit, filter, export) are not scheduled this sprint, so they
> are not previewed-ahead.

## Preview Variant

- **Variant:** static
- **Rationale:** CalcApp already exists (Vite + React); a scaffold would write placeholder UI into `src/` on `main` before the task branch exists. Static keeps the preview disposable and off the main line.
- **Scaffold path:** —

## UI Previews

### Preview: TASK-005 — Dashboard with per-category totals (UI)

```
 ┌──────────────────────────────────────────────────────────────┐
 │  CalcApp      Dashboard            [Dashboard] [Add Expense]  │
 ├──────────────────────────────────────────────────────────────┤
 │  This month — December 2026                                   │
 │  Total: 50.00 €                                               │
 │                                                               │
 │  By category                                                  │
 │  ┌───────────────┬──────────┐                                 │
 │  │ Food          │  50.00 € │                                 │
 │  │ Transport     │   7.50 € │   <- only categories with spend │
 │  └───────────────┴──────────┘                                 │
 │                                                               │
 │  Expenses (newest first)                                      │
 │  ┌──────────────────────────────────────────────────────────┐ │
 │  │ 50.00 € — Food — 2026-12-01   [Edit] [Delete]            │ │
 │  │  7.50 € — Transport — 2026-11-15  [Edit] [Delete]        │ │
 │  └──────────────────────────────────────────────────────────┘ │
 └──────────────────────────────────────────────────────────────┘

 New this sprint: the "By category" block (totals for the current calendar month).
 Not in this sprint (later): month/category filter controls, Export button, /edit/:id page.
```

## Feature Previews

### Preview: TASK-005 — Per-category totals (Feature walkthrough)

```
 Step 1: I open the dashboard (/).
 Step 2: The page reads all stored expenses (loadExpenses) and computes the current
         month via monthTotal (unchanged) and now totalsByCategory(expenses, "2026-12")
         from src/selectors.ts.
 Step 3: The "By category" block lists each category that has a non-zero total,
         formatted with formatAmount.
 Step 4: An expense dated last month is excluded from the breakdown (but still shown
         in the full list, which is unchanged).

 Edge cases:
 - No expenses this month  -> the "By category" block is hidden (consistent with
   the existing "No expenses yet" empty state).
 - 1,000 expenses          -> the totals derivation is a single O(n) pass (REQ-101,
   reclassified at FIX to the derivation cost); the browser paint is validated
   separately — jsdom is not the reference machine.
```

## Data Model Preview

```
 Expense (unchanged): { id?, amount: number, category: Category, date: "YYYY-MM-DD" }
 Derived (not stored): totalsByCategory(expenses, month) -> { category, total }[]
 No schema change, no new localStorage key.
```

## Architecture Preview

```
 Home.tsx ──uses──> selectors.totalsByCategory()   (pure, DES-002)
   │
   └──renders──> "By category" block (new)
 storage.ts / expense.ts / money.ts unchanged
```

## UX Notes

_UX heuristic pass (inline):_

- `[UX-HEURISTIC · MEDIUM]` The category breakdown and the list both show money amounts — ensure the two totals are visually distinct (label "This month" vs the list) so a user does not confuse the breakdown total with a row.
- `[UX-HEURISTIC · LOW]` Do not signal categories by colour alone (WCAG): the category name is text, so this is satisfied by design.
- `[UX-HEURISTIC · LOW]` Amounts right-aligned in the breakdown for scanability.

## Inform-tier Decisions

*(Agent choices made during PREVIEW that were individually low-stakes; accepted as-is.)*

- Rendered the preview as a static ASCII wireframe (no mockup tooling) — disposable, no setup cost.
- The "By category" block lists only categories with spend (matches REQ-001 AC3).
- Kept edit / filter / export out of the preview — they are not scheduled this sprint (no preview-ahead).
- Used "December 2026" as the illustrative month to match the current month total example.
