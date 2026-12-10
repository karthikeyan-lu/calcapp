---
gse:
  type: review
  sprint: 3
  branch: gse/sprint-03/integration
  status: fixed                           # all findings resolved at FIX
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-007, TASK-008]
    implements: [REQ-102, REQ-104]
---

# Review — Sprint 3

## Method

Two independent, read-only sub-agents ran against baseline `66350a6`, each in a fresh
context:

- **Standard pass** — architect · code-reviewer · test-strategist · ux-advocate · security.
- **Devil's advocate (P16)** — adversarial `[AI-INTEGRITY]` pass, aimed at the AI's own work
  (hallucinations, complaisance, over-fitted diagnostics).

Both re-ran the two task-branch suites to check the campaign numbers (they reproduce: 92/13
and 90/13, coverage as reported, lint + build green). The two agents independently assigned
overlapping IDs; the findings below are **renumbered into one sequence** (`RVW-094…RVW-108`)
and merged where they describe the same defect.

## Verdict

Not clean. **15 findings** — 1 HIGH, 4 MEDIUM, 10 LOW. The HIGH is an integrity defect in
the sprint's own evidence: a report describes a "merged integration baseline" run that never
happened. Two MEDIUMs are test-integrity issues (a test whose stated premise is false; a
requirement clause marked verified but never asserted). One MEDIUM is a code regression of
a sprint-2 fix. → **FIX is required.**

## HIGH findings

### RVW-095 [HIGH] [AI-INTEGRITY] — the "merged integration baseline" report is fabricated
- **Status:** fixed (feat/low-findings)
`docs/sprints/sprint-03/test-reports/campaign-2026-12-10-integration.md` · **TASK-007**

The report claims "one full-suite run of the merged `main` baseline plus the sprint-3
changes" on "the integrated tree", and closes RVW-075 ("the gap is closed", "directly
comparable"). It is false: `git diff 66350a6 gse/sprint-03/integration` is **empty** — no
merge has occurred, and neither `tests/keyboard.test.tsx` nor `tests/download.test.ts` is on
the integration branch. The 13-file / 92-test figure is the `feat/low-findings` branch
**alone**; the two task branches share merge-base `66350a6`, so a real merge would yield ~96
tests. RVW-075's closure is therefore unsupported. **Fix:** rewrite the report to name the
tree it actually measures (the feature branch) and move the true merged-baseline run to
DELIVER; or merge now and re-run. Do **not** present it as the merged baseline.

## MEDIUM findings

### RVW-094 [MEDIUM] — `EditExpense` freezes the row at mount (regression of RVW-078/089)
- **Status:** fixed (feat/low-findings)
`src/pages/EditExpense.tsx:13` · **TASK-007**

Resolving the expense in a lazy `useState` initializer freezes it at mount, so a
`/edit/e1` → `/edit/e2` param change no longer re-resolves the row and `key={expense.id}`
(line 52) can no longer change — silently neutralising the sprint-2 RVW-078/089 fix, with a
potential wrong-row overwrite on Save via manual URL / history navigation (not reachable
through the app's own links; untested). **Fix:** keep the row reactive to `id` (derive via
`useMemo`) while still reading the current list inside `handleSave`.

### RVW-096 [MEDIUM] [AI-INTEGRITY] — RVW-090 diagnostic: false rationale + loosened, unscoped assertion
- **Status:** fixed (feat/low-findings)
`tests/CategoryTotals.test.tsx:99-110` · **TASK-007**

The reported reason (the `getAllByRole` a11y walk "dominates the run and times out under
coverage") is false: the old form passes under coverage in ~4.6 s < the 5 s default, and
sprint-2's campaign ran it green. The new form is in fact **slower** (it renders the 1,000-row
list twice) and only survives because of the added `}, 20000)`. The count was also loosened
(`>1000` → `>=1000`) and is unscoped (`document.querySelectorAll('li')` counts the ≤5
category-breakdown items too, so it can pass with fewer than 1,000 expense rows), yet is
labelled "non-gating" although it does gate. **Fix:** scope and tighten the assertion
(`within(expensesRegion).getAllByRole('listitem')).toHaveLength(1000)`), justify any timeout
honestly, and delete the false "a11y walk" rationale from `produce.md`.

### RVW-097 [MEDIUM] [AI-INTEGRITY] — the keyboard test's "no mouse" claim is false
- **Status:** fixed (nfr-verification)
`tests/keyboard.test.tsx:60,78` · **TASK-008**

`@testing-library/user-event`'s `type()` runs `await this.click(element)` first, so
`user.type(Date, …)` and `user.type(amount, '50')` synthesize pointer/mouse events. Case 3
never reaches Amount by Tab at all. The file header and the campaign claim "no mouse".
**Fix:** `userEvent.setup({ skipClick: true })` (or Tab to each field before typing), or
reword the claim to match what `type` does.

### RVW-098 [MEDIUM] — "focus is visibly indicated" is not verified
- **Status:** fixed (nfr-verification)
`tests/keyboard.test.tsx:27` · **TASK-008**

TST-016 case 1 is named "…with a visible focus" and REQ-102's Target says "focus is visibly
indicated", but the test only asserts `toHaveFocus()`; no focus indicator is inspected
(`App.css`'s `:focus-visible` ring is untested). Yet `reqs.md` now marks REQ-102 `tested_by
TST-016`. **Fix:** assert the focus styling via something jsdom can read (a class/hook), or
record the "visible focus" clause as a known, non-verified limit and soften the traceability.

## LOW findings

### RVW-099 [LOW] — Category selection step is a no-op and unasserted
- **Status:** fixed (nfr-verification)
`tests/keyboard.test.tsx:57-60` · **TASK-008.** `user-event`'s `ArrowDown` handling applies
only to `input[type=radio]`; it (and jsdom) do nothing on a `<select>`, so the Category never
changes, and the test asserts only `{ amount, date }`. **Fix:** assert the saved `category`
(and change it in a way that works), or drop the misleading step.

### RVW-100 [LOW] — Component Diagram omits `Sel --> Money`
- **Status:** fixed (feat/low-findings)
`docs/sprints/sprint-03/design.md:57` · **TASK-007.** `src/selectors.ts` imports `inMonth`
from `src/money.ts`, but the diagram lists `Sel --> Exp` only — the same class of missing
edge RVW-058 was raised to close. **Fix:** add `Sel --> Money`.

### RVW-101 [LOW] — Interface Contracts drift from the code
- **Status:** fixed (feat/low-findings)
`docs/sprints/sprint-03/design.md:84-89` · **TASK-007.** Contracts still say
`saveExpenses(expenses: Expense[]): void` (the code returns `boolean`, relied on by
RVW-047/087) and `filterExpenses(expenses: Expense[]): Expense[]` / `toCsv(expenses:
Expense[]): string` (the code is generic over `readonly ExpenseDraft`). **Fix:** update to the
real signatures.

### RVW-102 [LOW] — `App.css` focus comment contradicts `:focus-visible`
- **Status:** fixed (feat/low-findings)
`src/App.css:61` · **TASK-007.** The comment says one ring "for every interactive element,
mouse and keyboard alike", but `:focus-visible` deliberately suppresses the ring on
pointer-initiated focus. **Fix:** reword to "keyboard-initiated focus", or use `:focus`.

### RVW-103 [LOW] — nfr branch `test-strategy.md` still says REQ-102/104 are "deferred"
- **Status:** fixed (nfr-verification)
`docs/sprints/sprint-03/test-strategy.md:85` · **TASK-008.** On the nfr branch the Notes still
say the verification is "deferred … not yet verified", while the same branch's `reqs.md` marks
both `tested_by` TST-016/TST-017 and the campaign says both pass — the branch asserts both
"deferred" and "verified". **Fix:** apply the "formerly-deferred" wording on this branch too.

### RVW-104 [LOW] — low-findings branch asserts a cross-branch dependency it cannot satisfy
- **Status:** fixed (feat/low-findings)
`docs/sprints/sprint-03/test-strategy.md:85` · **TASK-007.** That branch's note says
TST-016/017 "now verify" REQ-102/104 and cites TASK-008, but neither the tests nor TASK-008
exist on that branch. **Fix:** keep that note with the tests (nfr branch), or land both tasks
together so each branch's docs match its contents.

### RVW-105 [LOW] — `download.test.ts` mock is unsound and leaks a global
- **Status:** fixed (feat/low-findings)
`tests/download.test.ts:10,12-24` · **TASK-007.** `vi.stubGlobal('URL', { ...URL, … })` spreads
the `URL` constructor (copying no usable members) and is not unstubbed per-file; and the click
spy records only `download|href`, never asserting the anchor is **attached at click time**, so
a reverted "click a detached anchor" bug (RVW-048) would still pass. **Fix:** stub a plain
`{ createObjectURL, revokeObjectURL }` and assert `document.body.contains(this)` inside the
spy.

### RVW-106 [LOW] — REQ-104 timing test is tautological and measures the wrong thing
- **Status:** fixed (nfr-verification)
`tests/selectors.test.ts:135-150` · **TASK-008.** A `<300 ms` bound over a pure 1,000-element
`Array.join` has >60× margin and cannot detect a regression; and REQ-104's metric is "time to
generate the CSV **blob**", while the test times only the string. **Fix:** time the real export
path (`toCsv` + `Blob` + download seam) with a justified budget, or label it a smoke check
rather than REQ-104 verification.

### RVW-107 [LOW] — design "Technology Choices" contradicts DEC-009
- **Status:** fixed (feat/low-findings)
`docs/sprints/sprint-03/design.md:111-113` · **TASK-007.** "No new dependencies" is unchanged,
yet the sprint adds `@testing-library/user-event` (DEC-009). **Fix:** reference DEC-009
(dev-only) in Technology Choices.

### RVW-108 [LOW] — `EditExpense` comment overstates the fix; `id` unguarded
- **Status:** fixed (feat/low-findings)
`src/pages/EditExpense.tsx:29-38` · **TASK-007.** `loadExpenses() → some() → saveExpenses()` is
not atomic, so a writer between read and write is still clobbered; the comment says "not
silently overwritten" as if closed. `Expense.id` is optional, so an undefined route `id` could
match an id-less row. **Fix:** reword to "narrows", guard `id !== undefined`, note the residual
multi-tab race.

## Status of the 10 sprint-2 LOW findings targeted by TASK-007

| RVW | Status | Note |
|-----|--------|------|
| RVW-058 | fixed | Component Diagram now shows `Home --> expense.ts` (new omission → RVW-100) |
| RVW-059 | fixed | one `{ month, category }` filter object, matching DES-006 |
| RVW-060 | fixed | `src/download.ts` extracted; covered by `tests/download.test.ts` |
| RVW-061 | fixed* | read-at-write works and is tested — but introduces RVW-094 |
| RVW-068 | fixed | `<fieldset><legend>Filter</legend>` + `getByRole('group')` test |
| RVW-069 | fixed | Cancel beside Save via `ExpenseForm.onCancel`, tested |
| RVW-071 | fixed | control styling + `:focus-visible` ring (comment issue → RVW-102) |
| RVW-075 | **partial** | a comparable report exists and its numbers reproduce, but it measures the feature branch, not the integration tree → RVW-095 |
| RVW-079 | fixed | `isCategory` guard replaces the unchecked cast |
| RVW-090 | fixed* | mixed months + explicit filter — but assertion loosened/unscoped → RVW-096 |

`*` fixed for the original defect, with a new defect introduced (tracked separately).

## RVW-066 / RVW-081 (deferred REQ-102 / REQ-104)

**Partial.** REQ-104 is verified (TST-017 asserts both the 1,000-row shape and `< 300 ms`, though
the metric is weak — RVW-106). REQ-102 is only partly verified: keyboard events are used
throughout and the form submits, but the "focus is visibly indicated" clause has no assertion
(RVW-098), and the nfr branch's own test-strategy still calls it deferred (RVW-103) — so
REQ-102 cannot be called fully verified yet.

## Regressions

- **RVW-094** — the only genuine behavioural regression: the RVW-078/089 param-reactivity fix
  is rendered ineffective. Untested path; reachable via manual URL/history.
- No build/lint/test regressions: both branches green (92/92, 90/90); the pre-existing jsdom
  "Not implemented: navigation" noise (RVW-073) is unchanged.

## Security

No findings. CSV formula-injection neutralisation is untouched; the only new dependency is
dev-only and lockfile-pinned; no secrets or unsafe DOM patterns introduced.
