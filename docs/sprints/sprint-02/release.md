---
gse:
  type: release
  sprint: 2
  version: v0.3
  tag: v0.3
  commit: 2fc5dd1
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    implements: [TASK-004, TASK-006]
---

# Release v0.3 — Sprint 2

## Overview

Sprint 2 delivered CalcApp **v0.3**: the three deferred v0.2 features — **edit** an expense,
**filter** the dashboard by month/category, and **CSV export** — plus the triage of the six open
v0.1 review findings. The review also **restored the build gate** and hardened the tests after a
first PRODUCE pass that was "green" on tests+lint but **red on `tsc -b`**.

## What's New

### Features
- **Edit an expense** — a dedicated `/edit/:id` page reuses `ExpenseForm` prefilled. (TASK-006 · REQ-002)
- **Filter the dashboard** by month and category — ephemeral; drives the list, total, breakdown and export. (TASK-006 · REQ-003)
- **Export to CSV** — `amount,category,date`, filter-aware, formula-injection-safe. (TASK-006 · REQ-004)

### Improvements
- v0.1 LOW findings triaged: memory-router test, `errorElement` + test, `Expense` type reuse, dashboard-list assertion. (TASK-004)
- **`npm run build` is now part of the PRODUCE/campaign gate** (RVW-080); find/totals helpers are generic over the element type (RVW-054).
- Tests strengthened to assert their declared clauses; jsdom Blob/object-URL handling fixed.

### Bug Fixes
- Edit-save now surfaces a failed write instead of losing the change silently. (RVW-047/087)
- The dashboard empty state is filter-aware ("No expenses match this filter" + "Show all months"). (RVW-050)

## Quality Summary

| Metric | Value |
|--------|-------|
| Code coverage (statements) | **99.37%** (98.09% branch) on the merged `main` |
| Tests | **86 / 86 passing** · `npm run build` green |
| Tests before delivery | TASK-006, TASK-004 — `test_evidence: pass` |
| Review findings | 47 raised (**6 HIGH**, 18 MEDIUM, 23 LOW) · **37 fixed** · 10 LOW open (non-blocking) |
| Health score | 7.75 / 10 |
| Security findings | 0 exploitable; CSV injection explicitly verified neutralised |

## Known Issues

- **10 LOW findings open** (RVW-058/059/060/061/068/069/071/075/079/090) — non-blocking; fixable with `/gse:fix --severity LOW`.
- **REQ-102 / REQ-104 verification deferred** (RVW-066/081): no keyboard-event test and no 1,000-row `toCsv` timing test yet.

## Sprint History

- **Sprint 2 goal:** implement the deferred v0.2 features and clear the v0.1 LOW findings.
- **Delivered:** 2 tasks (TASK-006, TASK-004). Budget 6/10 pts.
- **Commits:** squash-merged `feat/deferred-v0-2-features` + `feat/triage-low-findings` into
  `gse/sprint-02/integration`, then `--no-ff` into `main` (`2fc5dd1`); tagged **v0.3**.
