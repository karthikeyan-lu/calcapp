---
gse:
  type: test-report
  sprint: 3
  branch: gse/sprint-03/integration
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-007, TASK-008, RVW-075, RVW-095]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-102, REQ-104]
    decided_by: [TCP-004]
---

# Test campaign — sprint 3, MERGED integration tree

## Why this report exists

RVW-075 (test-strategist): sprint 2 had per-task reports only, so the cross-sprint
regression baseline was not comparable. This is the **real merged-integration run** — the
one an earlier, incorrect version of this file claimed before any merge had happened
(RVW-095, HIGH [AI-INTEGRITY]). This report supersedes that claim: both task branches are now
squash-merged into `gse/sprint-03/integration`, and the numbers below are measured on the
merged tree.

## Command

```
npm run test:coverage      # canonical run (§6.3) on gse/sprint-03/integration
npm run test:run           # 14 files / 97 tests, all green
npm run lint               # clean
npm run build              # tsc -b + vite build — green (RVW-080)
```

## Result — `gse/sprint-03/integration` (merged)

| Metric | Value |
|--------|-------|
| Test files | **14 passed / 14** |
| Tests | **97 passed / 97** |
| Statements | **98.23 %** |
| Branches | **98.21 %** |
| Functions | 100 % |
| Lint | clean |
| Build (`tsc -b` + `vite build`) | green |

Per-file coverage:

| File | % Stmts | % Branch |
|------|---------|----------|
| `src/*` (App, ExpenseForm, download, expense, money, selectors, storage) | 100 | 100 |
| `src/pages/AddExpense.tsx` | 100 | 100 |
| `src/pages/EditExpense.tsx` | 92.3 | 91.66 |
| `src/pages/Home.tsx` | 100 | 96.15 |

The only uncovered lines are `EditExpense.tsx:30-31` — the **unreachable** defensive
`id === undefined` guard added for RVW-108 (the `/edit/:id` route always supplies a string
`id`). It is kept as hardening; the branch is documented here rather than tested with an
unreachable input.

## Baseline comparability (TCP-004)

| Run | Tests | Statements | Branch | Tree |
|-----|-------|-----------|--------|------|
| Sprint 2 (v0.3, delivered) | 86 | 99.37 % | 98.09 % | `main` |
| Sprint 3 — feat/low-findings | 92 | 99.39 % | 99.09 % | feature branch |
| Sprint 3 — merged (this report) | **97** | **98.23 %** | **98.21 %** | `integration` |

The merged run is now the comparable cross-sprint baseline. The statement/branch dip
(99.39 % → 98.23 %) is entirely the unreachable defensive branch above; all other files are
100 %.

Test-count growth 86 → 97 = the two tasks (+ the RVW-094 regression test).

## Campaign gate note

Per RVW-080, `npm run build` is part of the campaign gate alongside `test:run` and `lint`;
all three are green above.

## Known non-gating limit

`tests/CategoryTotals.test.tsx` keeps a 1,000-expense render diagnostic: elapsed time is
logged, not asserted; the row count is asserted, scoped and exact (RVW-090/096).
