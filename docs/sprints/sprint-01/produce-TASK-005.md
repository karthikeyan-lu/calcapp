---
gse:
  type: doc
  sprint: 1
  branch: gse/sprint-01/feat/category-totals
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-005]
    implements: [REQ-001, DES-002]
    decided_by: [DEC-004]
---

# PRODUCE — TASK-005 (per-category totals)

## What was produced

- `src/selectors.ts` *(new)* — framework-free `totalsByCategory(expenses, month)` (DEC-004 / DES-002).
- `src/pages/Home.tsx` — renders a **"By category"** region (this month's total per category), and wraps the expense list in an **"Expenses"** region.
- `tests/selectors.test.ts` *(new)* — TST-001..004 (unit + performance) and TST-007 (policy: selectors imports no React).
- `tests/CategoryTotals.test.tsx` *(new)* — TST-005 (integration) and TST-006 (e2e flow).
- `tests/Home.test.tsx` — queries scoped to the new regions (updated, not weakened).

## Test evidence

`npm run test:run` → **48 passed / 48** (100%); `npm run lint` → clean. Campaign: `TCP-001`.

## Manual verification

```sh
npm run dev            # open the printed URL
# add a couple of expenses this month (e.g. Food 42.50, Food 7.50, Transport 7.50)
# the dashboard shows: Total 57.50 € and "By category": Food 50.00 €, Transport 7.50 €
# add an expense dated last month -> it stays in the list but is not in the breakdown
```

## Inform-tier Decisions

- Added an `aria-label="Expenses"` region around the list so tests can scope queries to it (the breakdown would otherwise collide with the list).
- Rendered each category as `"{category}: {amount}"` text inside a `<ul>` (accessible without colour-only signalling).
- Hid the breakdown entirely when nothing was spent this month (consistent with the existing empty state).
- Grouped with a `Map` (first-seen order) rather than sorting by amount — simplest, deterministic.
- Symlinked `node_modules` from the main checkout into the worktree instead of `npm ci` (build-time shortcut; not committed).
