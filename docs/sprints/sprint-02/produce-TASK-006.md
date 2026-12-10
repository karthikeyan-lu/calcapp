---
gse:
  type: doc
  sprint: 2
  branch: gse/sprint-02/feat/deferred-v0-2-features
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-006]
    implements: [REQ-002, REQ-003, REQ-004]
    decided_by: [DEC-003, DEC-004, DEC-006]
---

# PRODUCE — TASK-006 (edit / filter / CSV export)

## What was produced

- `src/selectors.ts` — added `filterExpenses(expenses, { month?, category? })` and
  `toCsv(expenses)` (header `amount,category,date`; RVW-028 formula-injection guard); the module
  stays framework-free.
- `src/pages/EditExpense.tsx` *(new)* — `/edit/:id` reuses `ExpenseForm` prefilled, saves and returns.
- `src/App.tsx` — added the `/edit/:id` route.
- `src/ExpenseForm.tsx` — optional `initial` + `submitLabel` props (add/edit reuse).
- `src/pages/Home.tsx` — Month/Category filter selects (ephemeral, default = current month) driving
  the list, the breakdown, the total and the export; an **Export CSV** button; a per-row **Edit** link.

## Test evidence

`npm run test:run` → **85/85**; `npm run lint` → clean; **`npm run build` → green** (RVW-080: `build`
is now part of the PRODUCE/campaign gate — `tsc -b && vite build`). Campaign: `TCP-003`.

## Manual verification

```sh
npm run dev
# /  : pick Month = All months, Category = Food -> list + total + breakdown follow
#      click Export CSV -> downloads the filtered rows (amount,category,date)
# /add an expense, click its Edit link -> /edit/:id prefilled, Save -> back on the dashboard
```

## Inform-tier Decisions

- The dashboard's **default filter is the current month** (keeps the v0.1 "this month" view); the
  list, total and breakdown all reflect the filter (REQ-003). The list is no longer "all expenses"
  by default — clear the month filter for that.
- CSV cells neutralise leading `= + - @` and quote cells containing `,`/`"`/newline.
- `Edit`/`Cancel` use router `Link`s; the export uses a Blob + object URL.
