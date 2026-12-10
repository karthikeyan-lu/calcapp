---
gse:
  id: TCP-003
  type: test-campaign
  title: "TASK-006 campaign — edit / filter / CSV export"
  sprint: 2
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  author: agent
  traces:
    derives_from: [TASK-006]
    implements: [REQ-002, REQ-003, REQ-004]
---

# Test Campaign TCP-003 — TASK-006

Command: `npm run test:run` (Vitest) · Branch: `gse/sprint-02/feat/deferred-v0-2-features`
Result: **78 passed / 78** (12 files) · **100%** pass rate · ESLint clean.

## Sprint-2 tests (new)

| TST | Level | Validates | Result |
|-----|-------|-----------|--------|
| TST-008 | integration | REQ-002 (edit prefill + save) | ✅ |
| TST-009 | integration | REQ-002 (invalid edit rejected) | ✅ |
| TST-010 | unit | REQ-003 (filter by month) | ✅ |
| TST-011 | unit | REQ-003 (filter by category) | ✅ |
| TST-012 | integration | REQ-003 (filter controls) | ✅ |
| TST-013 | unit | REQ-004 (CSV format + header) | ✅ |
| TST-014 | unit | REQ-004 / RVW-028 (formula injection) | ✅ |
| TST-015 | integration | REQ-004 (export honours filter) | ✅ |

## Regression (pre-existing, all green)

`Home` tests updated to the new filter semantics (default = current month), `CategoryTotals`,
`selectors` (TST-001..007), `expense`, `money`, `storage`, `ExpenseForm`, `AddExpense`, `App`.

## Notes

- Two harness adjustments during the pass: the export test reads the Blob via `FileReader`
  (jsdom lacks `Blob.text()`); the 1,000-expense diagnostic seeds the current month so the default
  filter shows the whole list.
