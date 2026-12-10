---
gse:
  type: produce
  sprint: 3
  branch: gse/sprint-03/integration
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-007, TASK-008]
    implements: [REQ-102, REQ-104]
---

# PRODUCE — Sprint 3

Two tasks, each on its own worktree branch.

| Task | Branch | Deliverable | Gate |
|------|--------|-------------|------|
| TASK-007 | `gse/sprint-03/feat/low-findings` | the 10 LOW review findings (RVW-058..090) | 92/92 tests · 99.39 % stmts · lint clean · build green |
| TASK-008 | `gse/sprint-03/test/nfr-verification` | REQ-102 keyboard-only (TST-016) + REQ-104 CSV timing (TST-017) | 90/90 tests · 99.37 % stmts · lint clean · build green |

Evidence: `test-reports/campaign-2026-12-10-integration.md` (TASK-007) and
`test-reports/campaign-2026-12-10-TASK-008.md` (TASK-008).

## Scope Reconciliation

Every delivered file maps to the plan (TASK-007's ten findings; TASK-008's two
verifications). The only addition that is not a 1:1 fix/test is the `@testing-library/user-event`
dev dependency, which was explicitly Gated as **DEC-009** — deliberate, not drift. No OMITTED or
out-of-scope delta.

## Inform-tier Decisions

Accepted as-is at the PRODUCE closure (2026-12-10).

1. **`src/download.ts` API** — exposes a `downloadText(text, filename, mimeType)` primitive plus a
   `downloadCsv(csv, filename)` wrapper, rather than one `downloadCsv`. The primitive is directly
   testable (`tests/download.test.ts`); the wrapper keeps `Home` readable.
2. **`ExpenseForm.onCancel`** — an optional secondary-action prop so `EditExpense` renders Cancel
   beside Save (RVW-069) instead of painting its own button next to the shared form.
3. **`<fieldset>` scope** — the fieldset groups only the two filter selects (RVW-068); the Export
   button stays outside it, in the `.filters` wrapper.
4. **`EditExpense` write-time guard** — a new "this expense no longer exists" branch + `role="alert"`
   message (RVW-061), reported rather than silently dropped.
5. **RVW-090/096 diagnostic** — uses mixed months *and* sets the month filter to "All" explicitly;
   the row-count assertion is scoped to the expenses region and exact (1,000), with an explicit
   20 s timeout because that renders the 1,000-row list **twice** (default month, then All) — not
   because of the accessibility tree. (An earlier note wrongly blamed an a11y-tree walk; corrected
   at FIX per RVW-096.)
6. **TST-016 timers** — freezes only `Date` (`vi.useFakeTimers({ toFake: ['Date'] })`) so
   `user-event`'s internal delays keep working under a real `setTimeout`.
