---
gse:
  type: test-report
  sprint: 3
  branch: gse/sprint-03/test/nfr-verification
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-008]
    implements: [REQ-102, REQ-104]
    tested_by: [TST-016, TST-017]
    decided_by: [DEC-009]
---

# Test campaign — TASK-008 (REQ-102 keyboard, REQ-104 CSV timing)

## Scope

Verify the two non-functional requirements sprint 2 left as **deferred verification**
(RVW-066/081):

- **REQ-102** — the add and edit forms are operable with the keyboard only (usability).
- **REQ-104** — exporting 1,000 expenses to CSV stays under 300 ms (performance).

## Tests added

| Test | Validates | File | Level |
|------|-----------|------|-------|
| TST-016 | REQ-102 | `tests/keyboard.test.tsx` (3 cases) | integration |
| TST-017 | REQ-104 | `tests/selectors.test.ts` (perf case) | unit (performance) |

TST-016 uses `@testing-library/user-event` per REQ-102's own measurement — the dependency
was added under **DEC-009**. `setup({ skipClick: true })` (RVW-097) stops `type()` from
synthesizing a pointer click, so no mouse/pointer events are emitted. The three cases cover:
(1) every add-form control is reached by Tab in document order; (2) values (incl. the
category) are typed and the add form is submitted with the keyboard alone; (3) the prefilled
edit form is cleared/retyped and saved with the keyboard alone.

**REQ-102 is partial (RVW-098):** reachability, typing and submit are asserted; its
"focus is visibly indicated" clause is **not** verifiable in jsdom (`:focus-visible`) and is
recorded as a known limit — so `reqs.md` marks it `tested_by (TST-016 — PARTIAL)`.

TST-017 builds a 1,000-row set, times the real export path (`toCsv` **+ `Blob`**, RVW-106),
and asserts the elapsed time is < 300 ms.

## Result

| Metric | Value |
|--------|-------|
| Test files | 13 passed / 13 |
| Tests | **90 passed / 90** |
| Statements | **99.37 %** |
| Branches | **98.09 %** |
| Functions | 100 % |
| Lint | clean |
| Build (`tsc -b` + `vite build`) | green (RVW-080 gate) |

TST-016 and TST-017 both pass. REQ-102 and REQ-104 are now `tested_by` TST-016 / TST-017 in
`reqs.md`; the "verification deferred (RVW-066/081)" note is removed.

## Notes

- The keyboard test freezes only `Date` (`vi.useFakeTimers({ toFake: ['Date'] })`), leaving
  real timers so user-event's internal delays keep working.
- REQ-104 is a **Could**-priority NFR; the 300 ms target is generous for a hand-written CSV
  join and passes with wide margin.
