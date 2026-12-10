---
gse:
  id: TCP-001
  type: test-campaign
  title: "TASK-005 campaign — per-category totals (REQ-001)"
  sprint: 1
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  author: agent
  traces:
    derives_from: [TASK-005]
    implements: [REQ-001, REQ-101]
---

# Test Campaign TCP-001 — TASK-005

Command: `npm run test:run` (Vitest) · Branch: `gse/sprint-01/feat/category-totals`
Result: **48 passed / 48** (9 files) · **100%** pass rate · ESLint clean.

## Sprint-1 tests (new, this campaign)

| TST | Level | Validates | Result |
|-----|-------|-----------|--------|
| TST-001 | unit | REQ-001 (grouping) | ✅ pass |
| TST-002 | unit | REQ-001 (month exclusion) | ✅ pass |
| TST-003 | unit | REQ-001 (empty categories) | ✅ pass |
| TST-004 | performance | REQ-101 (< 200 ms @ 1,000) | ✅ pass |
| TST-005 | integration | REQ-001, REQ-103 | ✅ pass |
| TST-006 | e2e | REQ-001 (flow) | ✅ pass |
| TST-007 | policy | DEC-004 (framework-free) | ✅ pass |

## Regression (pre-existing, all still green)

`tests/Home.test.tsx` (4, updated for the new regions), `tests/AddExpense.test.tsx` (1),
`tests/ExpenseForm.test.tsx` (4), `tests/App.test.tsx`, `tests/storage.test.ts` (11),
`tests/money.test.ts` (7), `tests/expense.test.ts`.

## Notes

- **REQ-101** timing test is wall-clock and lenient; re-run in CI to catch regressions.
- **TST-007** is a policy test reading `src/selectors.ts` — it enforces DEC-004 (no `react` import). Harness reads the file via `process.cwd()` (fixed after the jsdom `import.meta.url` issue).
- **TST-006** was strengthened after the red run (it passed trivially before the feature existed).
- Code coverage not measured in this campaign — tracked by TASK-002.
