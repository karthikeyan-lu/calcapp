---
gse:
  type: review
  sprint: 2
  branch: gse/sprint-02/integration
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-004, TASK-006]
---

# Review — Sprint 2

Review execution: isolated (six perspective sub-agents).
DA execution: isolated (devil-advocate — AI-INTEGRITY section).

Scope: diff of `gse/sprint-02/feat/deferred-v0-2-features` (TASK-006) and
`gse/sprint-02/feat/triage-low-findings` (TASK-004) against `gse/sprint-02/integration`.
Findings IDs continue from sprint 1 (RVW-046): start at RVW-047.

## HIGH findings

### RVW-047 [HIGH] — Edit save ignores the storage-write result and navigates on failure

- **Perspective:** security-auditor, code-reviewer (two reviewers)
- **Location:** `src/pages/EditExpense.tsx` 28-29
- **Finding:** `handleSave` discards `saveExpenses`'s boolean and unconditionally `navigate('/')`. On a failed write (quota / private mode / blocked cookies) the edit is silently lost while the UI reports success — contradicting the add-path control (RVW-014/036).
- **Suggestion:** mirror `AddExpense` — on `false`, set an error, render `role="alert"`, do not navigate.
- **Task:** TASK-006 · **Status:** fixed

### RVW-050 [HIGH] — default "current month" filter hides older expenses; empty state reads as data loss

- **Perspective:** ux-advocate, code-reviewer, requirements-analyst (three reviewers)
- **Location:** `src/pages/Home.tsx` 33, 125-126
- **Finding:** `monthFilter` defaults to the current month and `filtered.length === 0` renders *"No expenses yet"*. A user whose data is all older opens the dashboard to "0.00 € / No expenses yet" — which reads as data loss; nothing signals an active filter, and the preview's "This month — …" cue was dropped.
- **Suggestion:** filter-aware empty state ("No expenses match this filter" + a "Show all months" action), and reinstate an explicit period label.
- **Task:** TASK-006 · **Status:** fixed

### RVW-054 [HIGH] — `filterExpenses` drops `Expense.id`; `npm run build` fails

- **Perspective:** requirements-analyst (verified: `tsc -b` reproduces)
- **Location:** `src/selectors.ts` 33-42 → `src/pages/Home.tsx` 132, 134, 138
- **Finding:** `filterExpenses(expenses: readonly ExpenseDraft[], …): ExpenseDraft[]` returns the base draft type, so `filtered`/`newestFirst` lose `id`; Home's key / Edit / Delete read `expense.id` → `TS2339` (×4) and the build is red. TASK-006's campaign ran `test:run` + `lint` only, never `build`.
- **Suggestion:** preserve the element type — `filterExpenses<T extends ExpenseDraft>(expenses: readonly T[], filter): T[]` (likewise `totalsByCategory`/`toCsv`); add `npm run build` to the PRODUCE gate and campaign evidence.
- **Task:** TASK-006 · **Status:** fixed

## MEDIUM findings

### RVW-048 [MEDIUM] — CSV download revokes the object URL synchronously and clicks a detached anchor
`Home.tsx` 67-75 (security-auditor, code-reviewer). Revoke on the next tick; append the anchor to the DOM before clicking. **TASK-006**

### RVW-049 [MEDIUM] — per-row Edit link has no distinguishing accessible name
`Home.tsx` 134 (ux-advocate, code-reviewer). Add an `aria-label` mirroring Delete (RVW-034). **TASK-006**

### RVW-051 [MEDIUM] — "Export CSV" does not reveal it exports only the filtered rows
`Home.tsx` 106-108 (ux-advocate). Label by scope ("Export filtered CSV (N rows)") or show the count. **TASK-006**

### RVW-052 [MEDIUM] — Month `<select>` can desync from its options after a delete
`Home.tsx` 36-39, 86 (ux-advocate). Keep a synthetic option for the active month (or reset the filter) so the control reflects the view. **TASK-006**

### RVW-053 [MEDIUM] — "Total:" lost its scope qualifier
`Home.tsx` 80-81 (ux-advocate). Restore "December 2026 — Total: …" / indicate a filtered total. **TASK-006**

### RVW-055 [MEDIUM] — `toCsv` line terminator contradicts the design contract (LF vs CRLF)
`src/selectors.ts` 52-57 vs `design.md` 80 (architect, code-reviewer, requirements-analyst). Make code and contract agree (emit `\r\n`, or fix the contract). **TASK-006**

### RVW-056 [MEDIUM] — `totalsByCategory(month?)` arity not reflected in the Interface Contracts
`src/selectors.ts` 17-24 vs `design.md` 69 (architect, requirements-analyst). Update the contract (or keep `month` required). **TASK-006**

### RVW-062 [MEDIUM] — `csvCell` quote/escape branch has zero test coverage
`src/selectors.ts` 48 (test-strategist; v8: line 48 uncovered). Add a comma/quote/newline case. **TASK-006**

### RVW-063 [MEDIUM] — TST-014 exercises only 1 of the 4 declared formula prefixes
`tests/selectors.test.ts` (test-strategist). `it.each(['=','+','-','@'])`. **TASK-006**

### RVW-064 [MEDIUM] — `errorElement` (RVW-11) ships without a test; App.tsx coverage 60%
`src/App.tsx` (code-reviewer, test-strategist). Add a test rendering an unknown path asserting "Something went wrong"; keep one `render(<App/>)` smoke test. **TASK-004**

### RVW-065 [MEDIUM] — REQ-002/003/004 traces not updated after implementation
`docs/sprints/sprint-02/reqs.md` (requirements-analyst). Fill `tested_by (TST-008..015)` + matrix Design/Tests cells. **TASK-006**

### RVW-066 [MEDIUM] — REQ-102/104 implemented but never verified (TASK-006 AC unmet)
`reqs.md`; `backlog` TASK-006 (requirements-analyst). Add a keyboard-only form test (REQ-102) and a 1,000-row `toCsv` timing test (REQ-104), or amend the AC. **TASK-006**

## LOW findings

### RVW-057 [LOW] — design says `ExpenseForm` "reused unchanged"; the branch adds `initial`/`submitLabel`
architect · `src/ExpenseForm.tsx` 6-12 · update the design's reuse contract. **TASK-006**

### RVW-058 [LOW] — Home gains a `Home → expense.ts` edge absent from the Component Diagram
architect · `src/pages/Home.tsx` 5-6. **TASK-006**

### RVW-059 [LOW] — filter state is two `useState` scalars, not the `{month, category}` object of DES-006
architect · `Home.tsx` 33-34. **TASK-006**

### RVW-060 [LOW] — CSV download side-effect embedded in `Home`
architect · `Home.tsx` 66-75 · extract a `src/download.ts` helper. **TASK-006**

### RVW-061 [LOW] — `EditExpense` mount snapshot vs `AddExpense` read-at-write (inconsistent)
architect · `EditExpense.tsx` 11, 24-29. **TASK-006**

### RVW-067 [LOW] — REQ-004 AC1 "one row per expense" unverified (single-expense test)
requirements-analyst, test-strategist · `tests/selectors.test.ts`. **TASK-006**

### RVW-068 [LOW] — filter controls have no group label (`<fieldset>`/legend)
ux-advocate · `Home.tsx` 83-109. **TASK-006**

### RVW-069 [LOW] — Edit-page Cancel is a detached link, not a button beside Save
ux-advocate · `EditExpense.tsx` 36-38. **TASK-006**

### RVW-070 [LOW] — "Expense not found" has no `role`/explanation
ux-advocate · `EditExpense.tsx` 14-21. **TASK-006**

### RVW-071 [LOW] — new interactive controls have no styling / focus outline
ux-advocate · `src/App.css`. **TASK-006**

### RVW-072 [LOW] — TST-008/009 declared clauses only partially asserted
test-strategist · `tests/EditExpense.test.tsx`. **TASK-006**

### RVW-073 [LOW] — TST-015 harness: dead spy, no header check, jsdom navigation noise
test-strategist · `tests/FilterExport.test.tsx`. **TASK-006**

### RVW-074 [LOW] — remaining coverage gaps (combined month+category filter, Edit link click, EditExpense no-match arm)
test-strategist · `src/selectors.ts`, `Home.tsx`, `EditExpense.tsx`. **TASK-006**

### RVW-075 [LOW] — cross-sprint regression baseline not comparable; run the merged integration suite (TCP-004)
test-strategist · `docs/sprints/sprint-01/test-reports/`. **TASK-006**

### RVW-076 [LOW] — the `formatAmount` non-breaking-space case (RVW-8) was removed
code-reviewer (weakened) **vs** test-strategist (redundant — the exact-string assertion above it already proves the separator). *Adjudication: keep the removal, but record it — the exact-string `toBe('42.50 €')` is the real guard; restoring a tautological `not.toMatch` adds nothing.* **TASK-004**

### RVW-077 [LOW] — default current-month filter is a v0.1 behaviour change not captured in a REQ or DEC
requirements-analyst · `Home.tsx` 31-34 · record a DEC or add a sentence to REQ-003. **TASK-006**

### RVW-078 [LOW] — `ExpenseForm` reads `initial` only on mount (no `key`; `/edit/e1 → /edit/e2` keeps stale values)
code-reviewer · `src/ExpenseForm.tsx` 15-17 · `key={expense.id}`. **TASK-006**

### RVW-079 [LOW] — unchecked `categoryFilter as Category` cast on the filter select
code-reviewer · `Home.tsx` 45 · guard with `isCategory`. **TASK-006**

## Regression scan

No comparable sprint-1 integration-tip run (per-task reports only). Both sprint-2 branches green —
`feat/deferred` 78/78 (12 files, 99.33% stmts), `feat/triage` 66/66 (10 files, 97.32%). **No HIGH [REGRESSION].**
**But `npm run build` (tsc -b) is RED** — RVW-054 (src) plus pre-existing test-type errors
(`tests/CategoryTotals.test.tsx` 47/64, `tests/FilterExport.test.tsx` `@ts-expect-error` unused): the
sprint-1 delivery also shipped a red `tsc -b`.

## AI Integrity Findings (devil's advocate)

_DA execution: isolated. These challenge the AI's own work (P16); several escalate/overlap standard
findings — noted inline._

### RVW-080 [HIGH] — the "green" PRODUCE/campaign gate never ran `npm run build`, which is RED  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-054)
- **Location:** `produce-TASK-006.md` 24-26 · `campaign-2026-12-10-TASK-006.md` 15-34 · `.gse/backlog.yaml`
- **Finding:** PRODUCE, TCP-003 and backlog `test_evidence` present TASK-006 as green ("78/78 · 100% · `pass`"), but only `test:run` + `lint` ran. Vitest transpiles (no type-check) and ESLint doesn't type-check, so green tests+lint coexist with a **non-compiling** app. `build` is red (RVW-054) and has been since sprint-1; the CI contract (lint→test:coverage→build) is unmet.
- **Suggestion:** add `npm run build`/`tsc -b` to the PRODUCE+campaign gate; downgrade passes a required build contradicts.
- **Task:** TASK-006 · **Status:** fixed

### RVW-081 [HIGH] — TASK-006 AC "REQ-102/104 verified" claimed met; neither has a test, and REQ-102 names an uninstalled library  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-066)
- **Location:** `.gse/backlog.yaml` · `reqs.md` · `test-strategy.md`
- **Finding:** `acceptance_criteria` requires REQ-102/104 verified + `test_evidence: pass`, yet both carry `tested_by (—)`; no test uses keyboard events; REQ-102's declared Measurement references `@testing-library/user-event`, **not installed** (absent from `package.json`+lockfile); REQ-104's 1,000-row timing doesn't exist.
- **Suggestion:** add the tests (installing `user-event`, or rewrite REQ-102's Measurement to the tools present) or amend the AC/reqs to record REQ-102/104 as deferred and set `test_evidence` accordingly.
- **Task:** TASK-006 · **Status:** fixed

### RVW-082 [HIGH] — campaign ✅ statuses overstate what the tests assert  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-072, RVW-067, RVW-063, RVW-062)
- **Location:** `campaign-2026-12-10-TASK-006.md` · tests
- **Finding:** TST-008..015 all ✅, but several don't verify their declared "Then": TST-008 only asserts `loadExpenses`; TST-009 only `role=alert` (not `aria-invalid`); TST-013 passes one expense, not two; TST-014 tests only `=` of `= + - @`. The blanket pass rate is presented as REQ verification.
- **Suggestion:** strengthen each test to its declared clause, or correct the campaign to the reduced coverage before it is used as delivery evidence.
- **Task:** TASK-006 · **Status:** fixed

### RVW-083 [MEDIUM] — default current-month filter is a v0.1 behaviour change with no DEC/P8/excluded alternative  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-050, RVW-077) · `Home.tsx` 31-45, 123-126. Make the empty state filter-aware, reinstate the period label, and record a DEC (or amend REQ-003). **TASK-006**

### RVW-084 [MEDIUM] — design contract promises `filterExpenses(...): Expense[]`; the code returns `ExpenseDraft[]`  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-054, RVW-056) · `design.md` 74-81 vs `src/selectors.ts`. Preserve the element type; add `build` to the gate. **TASK-006**

### RVW-085 [MEDIUM] — sprint-2 `test-strategy.md` is corrupted (triple TST-008..015 blocks); main and integration disagree  [AI-INTEGRITY]
Devil-advocate · `docs/sprints/sprint-02/test-strategy.md`. Rebuild once from the seeded file + a single new block; reconcile main and integration before DELIVER. **TASK-006**

### RVW-086 [MEDIUM] — harness `@ts-expect-error` is wrong (TS declares the method) and fails `tsc -b`  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-048, RVW-073) · `tests/FilterExport.test.tsx` 56-61. jsdom lacks `createObjectURL` at runtime but TS declares it → the directive is unused and breaks the build; stub via `vi.stubGlobal`. **TASK-006**

### RVW-087 [MEDIUM] — edit save discards the storage result and navigates on failure  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-047) · `EditExpense.tsx` 28-30. Mirror `AddExpense`; add a regression test. **TASK-006**

### RVW-088 [MEDIUM] — state files are stale after PRODUCE  [AI-INTEGRITY]
Devil-advocate · `.gse/plan.yaml` budget (0 consumed) · `status.yaml` phase LC01 + snapshot `planned` vs backlog `review`. Recompute budget/phase/snapshot at closure. **TASK-006 (orchestrator state)**

### RVW-089 [LOW] — `/edit/:id` → `/edit/:id` reuse keeps `ExpenseForm` state (no `key`)  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-078) · `ExpenseForm.tsx`/`EditExpense.tsx`. Add `key={expense.id}`; correct the design reuse claim. **TASK-006**

### RVW-090 [LOW] — the 1,000-row diagnostic was reshaped to fit the code  [AI-INTEGRITY]
Devil-advocate · `tests/CategoryTotals.test.tsx` (all rows moved to the current month). Keep a mixed-month case or set the filter explicitly. **TASK-006**

### RVW-091 [LOW] — design says `toCsv` is "CRLF-terminated"; the code emits LF  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-055) · `design.md` 80 vs `src/selectors.ts`. Align code/contract; assert the terminator. **TASK-006**

### RVW-092 [LOW] — the triage deletes a behavioural guard under a task with `requires_review: false`  [AI-INTEGRITY]
Devil-advocate (overlaps RVW-076) · `tests/money.test.ts`. Record a DEC for the removal (or replace the case with a direct separator assertion). **TASK-004**

### RVW-093 [LOW] — no sprint-2 DEC exists, and the Gate DECs omit the mandatory "Excluded alternative"  [AI-INTEGRITY]
Devil-advocate · `.gse/decisions.md`. Add a DEC for the default-filter change (with horizons + one excluded alternative); back-fill the missing `Excluded alternative:` lines. **TASK-006**

## Summary

- Total findings: **47** — HIGH **6**, MEDIUM **18**, LOW **23** (standard 33 + AI-integrity 14)
- AI-INTEGRITY findings: **14** · Regression: none (suite), but **`build` is red** (RVW-080)
- Triage: TASK-006 and TASK-004 → `fixing`; FIX required before delivery

