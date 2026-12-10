---
gse:
  type: preview
  sprint: 2
  branch: gse/sprint-02/integration
  preview_variant: static
  traces:
    derives_from: [REQ-002, REQ-003, REQ-004, DES-005, DES-006, DES-007]
    implements: [REQ-002, REQ-003, REQ-004]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Preview — Sprint 2

Static preview (the app already exists; no scaffold). Sprint-2 surfaces: the **edit page**, the
**filter controls** and the **Export** button on the dashboard.

## UI Previews

### Preview: TASK-006 — Edit an expense (desktop, `/edit/:id`)

```
 ┌──────────────────────────────────────────────┐
 │  CalcApp      Dashboard   [Add Expense]       │
 ├──────────────────────────────────────────────┤
 │  Edit Expense                                 │
 │                                               │
 │  Amount   [ 50.00        ]                    │
 │  Category [ Transport  v ]                    │
 │  Date     [ 2026-11-15   ]                    │
 │                                               │
 │  [ Save ]   [ Cancel ]                         │
 └──────────────────────────────────────────────┘
 Interactions: prefilled from storage by :id; invalid field -> message + aria-invalid,
 focus stays; Save -> updates storage, back to /; Cancel -> back to / unchanged.
 Edge cases: unknown :id -> "Expense not found" + link to /.
```

### Preview: TASK-006 — Dashboard with filter + export

```
 ┌──────────────────────────────────────────────────────────────┐
 │  CalcApp      Dashboard            [Dashboard] [Add Expense]  │
 ├──────────────────────────────────────────────────────────────┤
 │  This month — December 2026                                   │
 │  Total: 50.00 €                                               │
 │                                                               │
 │  Filter:  Month [ December 2026 v ]  Category [ All v ]  [Export CSV] │
 │                                                               │
 │  By category          Expenses (newest first)                 │
 │   Food      50.00 €    50.00 € — Food — 2026-12-01 [Edit][Delete] │
 │                        7.50 € — Transport — 2026-11-15 ...   │
 └──────────────────────────────────────────────────────────────┘
 New: filter selects (ephemeral — reset on reload) drive both the list and the
      breakdown; Export downloads the FILTERED rows as CSV (amount,category,date).
 Edge cases: filter matches nothing -> empty-state + total 0.00 €; Export with no
      rows -> header-only CSV.
```

## Data Model / Interfaces

`Expense` unchanged. New pure functions in `src/selectors.ts`:
`filterExpenses(expenses, { month?, category? })`, `toCsv(expenses)` (leading `= + - @` neutralised).

## UX Notes

_Inline heuristic pass:_
- `[UX · MEDIUM]` keep the editable row's **Edit** action distinguishable from **Delete** (distinct labels; both already get per-row `aria-label`s).
- `[UX · LOW]` Export honours the current filter — label it "Export filtered CSV" or show the count to avoid surprise.
- `[UX · LOW]` give filter selects visible `<label>`s (keyboard/AT parity, REQ-102).
