---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-001, TASK-002, TASK-005]
---

# Review — Sprint 1

Review execution: isolated (six perspective sub-agents: code-reviewer, security-auditor,
requirements-analyst, architect, test-strategist, ux-advocate).
DA execution: isolated (devil-advocate pass — see AI-INTEGRITY section).

Scope: diff of each task branch against `gse/sprint-01/integration` —
`feat/category-totals` (TASK-005), `feat/review-findings` (TASK-001), `test/coverage-baseline` (TASK-002).
Findings IDs continue past the day-2 review (`docs/review.md`, RVW-1..13): this review starts at RVW-014.

## Findings

### RVW-014 [MEDIUM] — `saveExpenses` swallows write failures; its premise is wrong

- **Perspective:** code-reviewer
- **Location:** `src/storage.ts` 30-38 (+ `src/pages/AddExpense.tsx` 19-23), branch `gse/sprint-01/feat/review-findings`
- **Finding:** the RVW-5 fix turns a throw into an empty `catch` and comments that the in-memory state still shows the expense — but `AddExpense` keeps no state; `Home` re-reads via `loadExpenses()`. On a `setItem` failure the expense is lost from the UI too, so the original symptom persists (only the crash is gone). The claim in `produce-TASK-001.md` is inaccurate.
- **Suggestion:** surface the failure (return a boolean from `saveExpenses` and show a message / keep the form open) or keep the row in shared state; at minimum correct the comment and the doc's verification claim.
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "8df3e93"

### RVW-015 [MEDIUM] — read-side date guard no longer mirrors the write-side rule

- **Perspective:** code-reviewer, architect (deduplicated)
- **Location:** `src/storage.ts` 14-28 (comment 11-13), branch `gse/sprint-01/feat/review-findings`
- **Finding:** RVW-4 tightened `validateExpense` to require an ISO `YYYY-MM-DD` date, but `isStoredExpense` still accepts any non-empty string; its "mirrors validateExpense" comment is now false. A stored non-ISO date (or padded legacy value) passes the load guard, renders, and is silently dropped from the month total — the exact bug class RVW-3/4 set out to remove, still reachable on the read side.
- **Suggestion:** share one predicate (e.g. export `isIsoDate` from `expense.ts`) and use it in both `validateExpense` and `isStoredExpense`; update the comment.
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "8df3e93"

### RVW-016 [MEDIUM] — TASK-001 artefacts falsely trace to deferred REQ-002

- **Perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-01/produce-TASK-001.md` 11 (+ `test-reports/campaign-2026-12-10-TASK-001.md` 13, `.gse/backlog.yaml` TASK-001)
- **Finding:** they declare `implements: [REQ-002, REQ-103]`, but nothing implements REQ-002 (no edit route/path/prefilled form) — REQ-002 is deferred by DEC-005. A false trace to a deferred requirement.
- **Suggestion:** retarget to REQ-103 (origin `derives_from: [RVW-3..RVW-6, GAP-01]`); apply the same fix in the TCP-002 frontmatter and `backlog.yaml` TASK-001.
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "b2728b2"

### RVW-017 [MEDIUM] — coverage baseline falsely implements deferred REQ-101/102/104

- **Perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-01/coverage.md` 11
- **Finding:** declares `implements: [REQ-101, REQ-102, REQ-103, REQ-104]`, but it is measured on the v0.1 integration base; REQ-102/104 are deferred (DEC-005) and REQ-101's feature is not on that base. A v0.1 measurement cannot implement v0.2 REQs.
- **Suggestion:** restrict to REQ-103 or to `derives_from: [TASK-002]` / `implements: []`, and note that REQ-101/102/104 are measured in the sprint that implements them.
- **Task:** TASK-002 · **Status:** fixed · **fixed_by_commit:** "8977f90"

### RVW-018 [MEDIUM] — REQ-101 measurement not satisfied: TST-004 times the function, not the render

- **Perspective:** requirements-analyst, test-strategist (deduplicated)
- **Location:** `tests/selectors.test.ts` 38-51, branch `gse/sprint-01/feat/category-totals`
- **Finding:** REQ-101's measurement is "seed 1,000 expenses and measure the render of the dashboard (including per-category totals)". TST-004 times only the pure `totalsByCategory` call and never renders `Home` (which also spreads/sorts 1,000 rows and formats each row), so the NFR is not actually exercised.
- **Suggestion:** add/replace with a test that seeds 1,000 expenses via `saveExpenses`, renders the dashboard with a frozen clock, and asserts wall-clock render < 200 ms.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "14855d7"

### RVW-019 [MEDIUM] — `design.md` not reconciled with the DEC-005 deferral

- **Perspective:** architect
- **Location:** `docs/sprints/sprint-01/design.md` 62, 64, 71-84, 119-122
- **Finding:** the design still advertises `filterExpenses`, `toCsv` (component table, interface contracts, DES-002) and the `/edit/:id` route + `EditExpense` component as in force, while DEC-005 defers REQ-002/003/004/102/104 and `selectors.ts` ships only `totalsByCategory`. A reader (and `/gse:tests`, `/gse:deliver`) cannot tell which contracts are active.
- **Suggestion:** annotate `design.md` — mark `filterExpenses`, `toCsv`, `EditExpense` and their interface contracts "deferred per DEC-005" — so the contracts match the delivered surface.
- **Task:** TASK-003 · **Status:** fixed · **fixed_by_commit:** "ea7bc77"

### RVW-020 [MEDIUM] — TST-006 is not the declared end-to-end flow

- **Perspective:** test-strategist
- **Location:** `tests/CategoryTotals.test.tsx` 43-56, branch `gse/sprint-01/feat/category-totals`
- **Finding:** the strategy defines TST-006 as an e2e flow (render `/`, open `/add`, submit, assert the breakdown updates). The test only checks conditional rendering and never navigates or submits; in the RED commit it passed without the feature. REQ-001's UI round trip is uncovered and pre-existing RVW-10 ("half of the T6 flow unverified") is not closed.
- **Suggestion:** implement the declared scenario (render `/`, go to `/add`, submit a Food expense, assert the `By category` Food line increases); rename the conditional-render test as the empty-state boundary case.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "14855d7"

### RVW-021 [MEDIUM] — month total is unlabelled and competes with the per-category totals

- **Perspective:** ux-advocate
- **Location:** `src/pages/Home.tsx` 35, branch `gse/sprint-01/feat/category-totals`
- **Finding:** the month total renders as a bare `Total: …` under the `<h1>` with no period label, while the new `By category` block shows a second set of money amounts; nothing ties them together. The approved preview carried a "This month — …" heading precisely to disambiguate, and the preview's own UX note flagged this as MEDIUM.
- **Suggestion:** restore the month context (e.g. `<h2>This month — {month}</h2>` or `Total for {month}: …`) grouping the total with the breakdown.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "14855d7"

### RVW-022 [LOW] — month-membership rule duplicated across modules

- **Perspective:** code-reviewer, architect (deduplicated)
- **Location:** `src/money.ts` 8-9 and `src/selectors.ts` 17-18
- **Finding:** `expense.date.slice(0, 7) === month` is implemented independently in `monthTotal` and `totalsByCategory`; the design even describes it as `startsWith`, so three formulations of one rule can drift.
- **Suggestion:** extract one `inMonth(date, month)` predicate and call it from both.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-023 [LOW] — dashboard walks the expense list three times; total and breakdown can disagree

- **Perspective:** code-reviewer
- **Location:** `src/pages/Home.tsx` 16-19
- **Finding:** each render runs `monthTotal`, then `totalsByCategory`, then a copy+`sort`; `total` and the sum of `breakdown` are computed separately and agree only by coincidence of identical predicates.
- **Suggestion:** derive `total` from `breakdown` (single source of truth) and memoise with `useMemo` on `expenses`/`month`.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-024 [LOW] — untested `handleDelete` guard; optional-id rows key on `undefined`

- **Perspective:** code-reviewer, test-strategist (deduplicated)
- **Location:** `src/pages/Home.tsx` 21-24, 55
- **Finding:** `isStoredExpense` accepts id-less drafts, so the `id === undefined` early-return is a real input and it is the one uncovered line; `<li key={expense.id}>` then gets an undefined key (React warning).
- **Suggestion:** add a test seeding an id-less row and clicking Delete; give such rows a stable fallback key or normalise a missing id at the storage boundary.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-025 [LOW] — `vi.stubGlobal('crypto', {})` is never unstubbed

- **Perspective:** code-reviewer
- **Location:** `tests/AddExpense-id.test.tsx` 20
- **Finding:** `vi.stubGlobal` is not undone by `vi.restoreAllMocks()`, so the stub leaks to later tests in the file (harmless today, a latent trap as it grows).
- **Suggestion:** add `vi.unstubAllGlobals()` to the `afterEach` in `tests/setup.ts` (or the test's own cleanup).
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "c66e33e"

### RVW-026 [LOW] — added test block ends without a trailing newline

- **Perspective:** code-reviewer
- **Location:** `tests/storage.test.ts` 89
- **Finding:** the new `RVW-5` describe block ends at EOF with no final newline — inconsistent with every other file in `tests/`.
- **Suggestion:** add the trailing newline (or enable ESLint `eol-last`).
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "c66e33e"

### RVW-027 [LOW] — date validation checks shape, not calendar validity

- **Perspective:** code-reviewer, security-auditor (deduplicated)
- **Location:** `src/expense.ts` 47-49
- **Finding:** `/^\d{4}-\d{2}-\d{2}$/` accepts `2026-13-45` / `2026-02-31`; a same-month impossible day still counts in the total. Documented as a deliberate scope choice, but leaves an edge case.
- **Suggestion:** if it matters, round-trip `new Date(date).toISOString().slice(0,10) === date` or validate ranges; otherwise record the limitation in REQ-002/103.
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "c66e33e"

### RVW-028 [LOW] — CSV formula injection must be pre-empted when REQ-004 is built

- **Perspective:** security-auditor
- **Location:** — (deferred REQ-004; no code in this diff)
- **Finding:** no export code exists yet, so nothing is exploitable now. Noted because when a field is written to a CSV cell, a value starting with `= + - @` is evaluated by spreadsheets; today's fields are constrained (enum/numeric/ISO) so it is unreachable, but a future free-text field would make it reachable, and the string is written unescaped.
- **Suggestion:** when implementing REQ-004, neutralize leading `= + - @ TAB CR` (prefix an apostrophe or quote+escape) and write `amount` as a bare number.
- **Task:** — (deferred) · **Status:** fixed · **fixed_by_commit:** "3022b14"

### RVW-029 [LOW] — REQ-001/101/103 traces not updated in `reqs.md`

- **Perspective:** requirements-analyst
- **Location:** `docs/sprints/sprint-01/reqs.md` 40, 159
- **Finding:** REQ-001's `Traces:` still reads `tested_by (—)` and its matrix row leaves Design/Tests blank, though REQ-001 is designed (DES-002), implemented (TASK-005) and tested (TST-001..006); the links exist only in `test-strategy.md`/`backlog.yaml`, not in the authoritative requirements artefact.
- **Suggestion:** set `tested_by (TST-001..006)` and fill the matrix cells; likewise for REQ-101/REQ-103.
- **Task:** TASK-003 · **Status:** fixed · **fixed_by_commit:** "3022b14"

### RVW-030 [LOW] — policy test TST-007 is too narrow to enforce DEC-004 reliably

- **Perspective:** architect, test-strategist (deduplicated)
- **Location:** `tests/selectors.test.ts` 55-60
- **Finding:** it matches only `from 'react'` / `from 'react-dom'`; side-effect imports (`import 'react'`), `require('react')`, and subpaths (`react/jsx-runtime`, `react-dom/client`) pass unnoticed.
- **Suggestion:** broaden the guard to all import forms and `react`-prefixed specifiers, or use ESLint `no-restricted-imports` scoped to `src/selectors.ts`.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-031 [LOW] — breakdown layout departs from the approved two-column wireframe

- **Perspective:** ux-advocate
- **Location:** `src/pages/Home.tsx` 39-45
- **Finding:** the preview shows category left / amount right-aligned; the implementation renders a ragged bulleted `<ul>` ("Food: 50.00 €"), so amounts cannot be scanned as a column.
- **Suggestion:** render a two-column layout with right-aligned amounts (keep the category as text).
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-032 [LOW] — "Expenses" heading drops the "(newest first)" sort hint

- **Perspective:** ux-advocate
- **Location:** `src/pages/Home.tsx` 52
- **Finding:** the preview labels the list "Expenses (newest first)"; the shipped `<h2>` reads only "Expenses", so the order is no longer communicated.
- **Suggestion:** restore the hint or add a short sort caption.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-033 [LOW] — section `aria-label` duplicates the visible `<h2>`

- **Perspective:** ux-advocate
- **Location:** `src/pages/Home.tsx` 37-38, 51-52
- **Finding:** `<section aria-label="By category">` + inner `<h2>By category</h2>` announce the same name twice to screen readers (noisy, can drift).
- **Suggestion:** use `aria-labelledby` pointing at the heading's id.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-034 [LOW] — every row's Delete button has the same accessible name

- **Perspective:** ux-advocate
- **Location:** `src/pages/Home.tsx` 55-60
- **Finding:** each row ends in a `<button>` named only "Delete"; tabbing a long list yields indistinguishable buttons and gives screen-reader users no indication of the row. Pre-existing, but now within a labelled region.
- **Suggestion:** give each button a distinguishing `aria-label` (category/amount/date), keeping the visible text.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

### RVW-035 [LOW] — delete test no longer verifies the breakdown reflects the deletion

- **Perspective:** test-strategist
- **Location:** `tests/Home.test.tsx` 70-77
- **Finding:** scoping the query to the list region was necessary, but it removed the only assertion that would catch a stale breakdown — a bug leaving `Food: 42.50 €` after deleting the last Food expense would pass.
- **Suggestion:** assert on the `By category` region after the delete (e.g. region gone, or Transport the only remaining line).
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

## Regression scan

No sprint-0 test report exists, so no cross-sprint baseline; all suites are fully green — **no HIGH [REGRESSION]**.
`feat/category-totals` 48/48 · `feat/review-findings` 49/49 · `test/coverage-baseline` 41/41
(97.29% stmts on the coverage-baseline branch — this is the **pre-sprint** integration base; the released figure is re-measured after the merges, RVW-037).

## AI Integrity Findings (devil's advocate)

_DA execution: isolated. These challenge the AI's own work (P16). Several escalate or overlap
standard findings — noted inline; kept distinct as integrity findings._

### RVW-036 [HIGH] — the RVW-5 fix documents a behaviour the code does not have  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-014)
- **Location:** `src/storage.ts` 30-37 (+ `produce-TASK-001.md` 33-34)
- **Finding:** the catch comment claims "the in-memory state still shows the expense", but `AddExpense` keeps no state and `Home` re-reads via `loadExpenses()`, so the expense disappears; the doc's manual-verification block asserts an outcome that cannot occur, and the fix silently drops data with no user signal.
- **Suggestion:** correct the comment + doc; return a success boolean from `saveExpenses` and surface the failure (or keep the row in shared state).
- **Task:** TASK-001 · **Status:** fixed · **fixed_by_commit:** "8df3e93"

### RVW-037 [HIGH] — "97.29%" is a pre-sprint baseline, and its stated evidence is contradicted by the repo's own report  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-017)
- **Location:** `docs/sprints/sprint-01/coverage.md` 19, 34-36, 47-49 (+ commit `91d16bb` trailer)
- **Finding:** 97.29% is measured on the integration base (no `src/selectors.ts`), yet stored as TASK-002's `code_coverage` and cited as the sprint's figure. Recomputing: the fixed-config worktree = 72/74 = 97.29%, but the report on disk in the main checkout has 7 files (no `main.tsx`) = 98.63% — so the doc's "97.29% in the main checkout" evidence line and the commit trailer are wrong, and the review's confirmation is independent of the artefact it validates.
- **Suggestion:** re-run coverage on the merged integration branch (with `selectors.ts`) and record that as the released figure; correct the evidence line and commit trailer; make the regression-scan check independent.
- **Task:** TASK-002 · **Status:** fixed · **fixed_by_commit:** "8977f90"

### RVW-038 [MEDIUM] — coverage config fix exists on exactly one branch  [AI-INTEGRITY]

- **Perspective:** devil-advocate
- **Location:** `vite.config.ts` 12,27 (feat branches / main) vs 11-18,30-35 (test/coverage-baseline)
- **Finding:** `coverage.include` + the conditional `.worktrees/**` exclude were added only on `test/coverage-baseline`; the two feat branches and main/integration still carry the old config (main-checkout report proves it — `main.tsx` missing). CI / any other branch reports the wrong file set, so "all files accounted for" holds on one branch only.
- **Suggestion:** land the `vite.config.ts` fix on the integration branch (or a standalone config commit the branches rebase onto) before citing sprint coverage.
- **Task:** TASK-002 · **Status:** fixed · **fixed_by_commit:** "c51245f"

### RVW-039 [MEDIUM] — plan.yaml budget is internally inconsistent and stale  [AI-INTEGRITY]

- **Perspective:** devil-advocate
- **Location:** `.gse/plan.yaml` 13-34, 64-71, 76
- **Finding:** the four tasks sum to 10 pts but `budget.consumed: 7` / `remaining: 3`; TASK-005 was added mid-sprint with `+3 pts` yet `consumed` was never updated; `updated` predates its content; `alerts: []` while consumption hits the cap. DEC-005 then justifies the deferral with "within its 10-point budget" — arithmetic the file contradicts (P15 state-integrity).
- **Suggestion:** recompute `consumed` (10) / `remaining` (0), bump `updated`, re-run coherence; correct DEC-005's budget sentence.
- **Task:** TASK-003 · **Status:** fixed · **fixed_by_commit:** "ea7bc77"

### RVW-040 [MEDIUM] — DEC-005 cites an "earlier decision" that does not exist  [AI-INTEGRITY]

- **Perspective:** devil-advocate
- **Location:** `.gse/decisions.md` 130-151 (esp. 142)
- **Finding:** DEC-005's rationale references "the earlier decision to keep v0.2 implementation for a later sprint", but the journal holds only DEC-001..004 — none about deferring v0.2 — and plan.yaml shows a v0.2 task was added mid-sprint. A circular/unsupported justification that makes a scope cut look deliberate.
- **Suggestion:** state the real basis (sprint goal = quality debt + requirements capture), or add a proper DEC for the deferral.
- **Task:** TASK-003 · **Status:** fixed · **fixed_by_commit:** "ea7bc77"

### RVW-041 [MEDIUM] — test-strategy misdescribes CI  [AI-INTEGRITY]

- **Perspective:** devil-advocate
- **Location:** `docs/sprints/sprint-01/test-strategy.md` 30 (+ `.github/workflows/ci.yml` 20)
- **Finding:** the strategy says CI runs `npm run test:run`, but the workflow runs `npm run test:coverage` (plus lint, build). The CI claim is false; ironically CI does run coverage.
- **Suggestion:** correct the strategy to `lint → test:coverage → build`, and note the `.worktrees` exclude is inert in a fresh CI checkout.
- **Task:** TASK-002 · **Status:** fixed · **fixed_by_commit:** "ea7bc77"

### RVW-042 [MEDIUM] — complaisance: 5 of 8 approved REQs deferred, artefacts never re-scoped  [AI-INTEGRITY]

- **Perspective:** devil-advocate (overlaps RVW-019, RVW-029)
- **Location:** `docs/sprints/sprint-01/reqs.md` 42-149 (+ `design.md` 59-84; `decisions.md` 130-151)
- **Finding:** REQ-002/003/004/102/104 (incl. two `Should`) were approved for v0.2 and marked `Since: sprint 1`, then deferred at scope reconciliation while the sprint was declared "coherent"; no REQ was marked deferred, and design.md still advertises the deferred contracts as in force.
- **Suggestion:** annotate the five deferred REQs and the design contracts as deferred with the successor-sprint reference, and record why the scope was cut.
- **Task:** TASK-003 · **Status:** fixed · **fixed_by_commit:** "ea7bc77"

### RVW-043 [MEDIUM] — TST-006 was never RED; the campaign glosses over it  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-020)
- **Location:** `docs/sprints/sprint-01/test-reports/campaign-2026-12-10-TASK-005.md` 43 (+ `tests/CategoryTotals.test.tsx` 43-56)
- **Finding:** the campaign says TST-006 "passed trivially before the feature existed" — i.e. green in the RED commit, so it did not satisfy failing-test-first and proves nothing about REQ-001; the same sentence calls it "strengthened after the red run", which is self-contradictory; it is also mislabelled "e2e flow".
- **Suggestion:** state plainly that TST-006 was not RED; implement the declared flow so it fails before the feature; or drop the REQ-001 e2e claim.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "14855d7"

### RVW-044 [MEDIUM] — REQ-101 (Must) "verified" by a tautological timing test; preview asserts an unmeasured <200 ms  [AI-INTEGRITY]

- **Perspective:** devil-advocate (escalates RVW-018)
- **Location:** `tests/selectors.test.ts` 37-51 (+ `test-strategy.md` 66-74; `preview.md` 71-76)
- **Finding:** TST-004 times one O(n) Map pass over 1,000 items, which cannot fail (<1 ms even on slow CI), so it is not a meaningful verification of a `Must` NFR whose metric is the dashboard paint; preview.md asserts the 1,000-expense dashboard "stays under 200 ms" with no measurement behind it.
- **Suggestion:** measure the render as RVW-018 asks, or downgrade REQ-101 to "not verified this sprint"; delete the unmeasured preview claim.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "14855d7"

### RVW-045 [LOW] — coverage/strategy overclaim REQ-103 integration coverage  [AI-INTEGRITY]

- **Perspective:** devil-advocate
- **Location:** `tests/CategoryTotals.test.tsx` 24 (+ `test-strategy.md` 130)
- **Finding:** TST-005 is labelled "REQ-001, REQ-103" and the Coverage Map lists REQ-103's integration cell as TST-005, but the test seeds only valid data and never feeds `{}`/`"hello"`/`null`/`42`/mixed rows — REQ-103's stated measurement. The link overstates the matrix.
- **Suggestion:** relabel TST-005 to REQ-001 only, or add a malformed-input integration render.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "3022b14"

### RVW-046 [LOW] — TST-007 depends on `process.cwd()` and a two-pattern grep  [AI-INTEGRITY]

- **Perspective:** devil-advocate (overlaps RVW-030)
- **Location:** `tests/selectors.test.ts` 53-60
- **Finding:** the DEC-004 guard reads `resolve(process.cwd(), 'src/selectors.ts')`, so it breaks or reads the wrong tree under a different cwd / `--root`; combined with RVW-030 (two literal patterns), the strategy's preferred option (scoped ESLint `no-restricted-imports`) was available and unused.
- **Suggestion:** resolve the path from `import.meta.url`, and implement the guard via the scoped ESLint rule.
- **Task:** TASK-005 · **Status:** fixed · **fixed_by_commit:** "0fa0147"

## Summary

- Total findings: **33** — HIGH **2**, MEDIUM **15**, LOW **16** (standard 22 + AI-integrity 11)
- AI-INTEGRITY findings: **11**
- Regression: none (no sprint-0 baseline; all suites green)
- Tasks reviewed: TASK-001, TASK-002, TASK-003 (already reviewed), TASK-005
- Triage: tasks with HIGH/MEDIUM findings (TASK-001, TASK-002, TASK-003, TASK-005) → `fixing`; FIX required before delivery

