---
gse:
  type: test
  sprint: 3
  branch: gse/sprint-02/integration
  traces:
    derives_from: [TASK-006]
    implements: [REQ-002, REQ-003, REQ-004]
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Test Definitions — Sprint 2

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 45% / Integration 25% / E2E 15% / Acceptance 10% / Policy 5%
- **Coverage target:** 60% (config; the branch reports ~99% statements)
- **Framework:** Vitest 4 + Testing Library + jsdom
- **Rationale:** the sprint adds framework-free derivations (`filterExpenses`, `toCsv`) — cheap, stable unit tests — plus UI (edit page, filters, export) covered by integration/e2e tests.
- **Alternative considered:** testing only through the rendered UI — slower and less stable for the CSV/derivation logic.
- **Revisit when:** a new domain appears, a security-sensitive module is added, or a HIGH quality gap opens.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint` → `npm run test:coverage` → `npm run build`.

## Unit Tests

### TST-010 — filterExpenses by month
- **Validates:** REQ-003 · **Component:** `src/selectors.ts` → `filterExpenses`
- **Then:** only expenses whose month matches are returned; unset month = no restriction
- **Level:** unit

### TST-011 — filterExpenses by category
- **Validates:** REQ-003 · **Given:** mixed categories, filter `Food` → only Food rows
- **Level:** unit

### TST-013 — toCsv format and header
- **Validates:** REQ-004 · **Given:** two expenses → `amount,category,date` header + one LF-terminated line each (ISO)
- **Level:** unit

### TST-014 — toCsv neutralises spreadsheet formula injection
- **Validates:** REQ-004, RVW-028 · **Given:** a value beginning `=` `+` `-` `@`
- **Then:** the cell is prefixed so it is not evaluated as a formula
- **Level:** unit

## Integration Tests

### TST-008 — editing prefills and saves an expense
- **Validates:** REQ-002 · **Given:** a stored expense; **When:** I open `/edit/:id`, change it, Save
- **Then:** storage holds the change and the dashboard list shows it
- **Level:** integration

### TST-009 — an invalid edit is rejected and nothing changes
- **Validates:** REQ-002 · **When:** the amount is 0 and Save · **Then:** `role=alert` + `aria-invalid`, storage unchanged
- **Level:** integration

### TST-012 — filter controls restrict the list and the total
- **Validates:** REQ-003 · **When:** I filter by month and category · **Then:** only matching rows + total
- **Level:** integration

### TST-015 — CSV export honours the active filter
- **Validates:** REQ-004 · **Then:** the exported CSV is header + the filtered rows only
- **Level:** integration

### TST-016 — the add and edit forms are operable with the keyboard only

- **Validates:** REQ-102 · **Then:** every field reachable, values typeable, the form submits, focus visible
- **Level:** integration

### TST-017 — toCsv stays under 300 ms for 1,000 expenses

- **Validates:** REQ-104 · **Given:** 1,000 expenses · **Then:** elapsed < 300 ms
- **Level:** performance

## Test Data

| Dataset             | Purpose                          | Location                          |
|---------------------|----------------------------------|-----------------------------------|
| seedExpenses        | month/category filter edge cases | tests/FilterExport.test.tsx       |
| 1,000-expense set   | REQ-101 render/perf diagnostic   | tests/CategoryTotals.test.tsx     |

## Notes

- **TST-016 / TST-017 (TASK-008):** TST-016 verifies REQ-102 keyboard-only — reachability,
  typing and submit — using `userEvent.setup({ skipClick: true })` (RVW-097) so no pointer
  events are emitted. REQ-102 is **partial**: its "focus is visibly indicated" clause is not
  verifiable in jsdom (`:focus-visible`) and is recorded as a known limit (RVW-098).
  TST-017 verifies REQ-104 (CSV blob < 300 ms, RVW-106).
- **LOW-finding regression tests (TASK-007):** the filter group label (RVW-068); Cancel-beside-
  Save (RVW-069) and read-at-write edit (RVW-061) in `tests/EditExpense.test.tsx`; the download
  helper (RVW-060) in `tests/download.test.ts`; and a mixed-month, explicitly-filtered,
  exactly-counted 1,000-row diagnostic (RVW-090/096, `tests/CategoryTotals.test.tsx`).
- **Cross-sprint baseline (RVW-075 / RVW-095):** the merged-integration full-suite run is
  recorded in `test-reports/campaign-2026-12-10-integration.md` (TCP-004).
