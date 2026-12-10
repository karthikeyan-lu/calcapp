---
gse:
  type: requirement
  sprint: 3
  branch: gse/sprint-02/integration
  elicitation_summary: "User (expert, solo, offline budget tracker) wants CalcApp v0.2 to help understand and manage spending: see per-category totals for the current month, edit a recorded expense instead of delete+re-add, filter the list by month/category, and export expenses to CSV. Quality expectations: must stay fast with ~1,000 expenses, the forms must work with the keyboard only, and corrupt stored data must never break the page. Agent reformulation: four functional capabilities (category totals, edit, filter, export) plus four measurable NFRs (dashboard perf, keyboard accessibility, load-boundary reliability, export perf)."
  traces:
    derives_from: [PLN-001]
    decided_by: []
  status: draft                        # carried from sprint 2
  carried_from: 1                       # written by /gse:compound consolidation
  created: "2026-12-10"
  updated: "2026-12-10"
---


# Requirements — Sprint 1

> ID convention: REQ-001..REQ-099 for functional requirements, REQ-101..REQ-199
> for non-functional requirements. IDs are project-unique and never reused.
> This file holds the COMPLETE current state of the project's requirements.
> Scope note: the already-shipped v0.1 capabilities (add / list / month total / delete /
> persistence) are the project's baseline; these REQs define the **v0.2** increment.
>
> **Deferred to a later sprint (DEC-005 — no implementing task in sprint 1):**
> **REQ-002, REQ-003, REQ-004, REQ-102, REQ-104**.

## Functional Requirements

### REQ-001 — Per-category totals on the dashboard

- **Feature:** category-totals
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** user
- **Capability:** see the total spent per category for the current month
- **Rationale:** understand where the money goes without adding entries up by hand
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given expenses 42.50 Food and 7.50 Food dated this month, when I open the dashboard, then the Food total is 50.00 €
  2. Given an expense dated last month, when I open the dashboard, then it is not counted in this month's per-category totals
  3. Given no expense in a category this month, when I open the dashboard, then that category is not shown in the breakdown
- **Traces:** derives_from (TASK-003) | tested_by (TST-001, TST-002, TST-003, TST-004, TST-005, TST-006) | supersedes (—) | superseded_by (—)

### REQ-002 — Edit an existing expense

- **Feature:** expense-edit
- **Status:** draft  
- **Changed:** sprint 2 — implemented (TASK-006; see Traces)
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** user
- **Capability:** change the amount, category and date of an expense already recorded
- **Rationale:** fix a mistaken entry without deleting it and re-adding it
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given a stored expense 42.50 Food dated 2026-12-01, when I edit it to 50.00 Transport dated 2026-11-15 and save, then the list shows 50.00 Transport 2026-11-15 and localStorage holds exactly that
  2. Given an edit with amount 0 (invalid), when I try to save, then the change is rejected with a message on the amount field and the stored expense is unchanged
  3. Given an edit that is saved, when I reload the app, then the edited values persist
- **Traces:** derives_from (TASK-006) | tested_by (TST-008, TST-009) | supersedes (—) | superseded_by (—)

### REQ-003 — Filter expenses by month and category

- **Feature:** expense-filter
- **Status:** draft  
- **Changed:** sprint 2 — implemented (TASK-006; see Traces)
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** user
- **Capability:** restrict the dashboard list to a chosen month and/or category
- **Rationale:** find specific expenses without scrolling the whole list
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given expenses in November 2026 and December 2026, when I filter to "December 2026", then only the December expenses are listed and the displayed total counts only those
  2. Given expenses across two categories, when I filter to "Food", then only the Food expenses are listed
  3. Given a filter that matches nothing, when it is applied, then an empty-state message is shown and the total is 0.00 €
- **Traces:** derives_from (TASK-006) | tested_by (TST-010, TST-011, TST-012) | supersedes (—) | superseded_by (—)

### REQ-004 — Export expenses to CSV

> **When implemented (RVW-028):** neutralize spreadsheet formula injection — prefix cells that begin with `=` `+` `-` `@` so Excel/Sheets cannot evaluate them.

- **Feature:** expense-export
- **Status:** draft  
- **Changed:** sprint 2 — implemented (TASK-006; see Traces)
- **Since:** sprint 1
- **Changed:** —
- **Type:** functional
- **Actor:** user
- **Capability:** download all recorded expenses as a CSV file
- **Rationale:** keep a copy of the data or open it in a spreadsheet
- **Priority:** Could
- **Acceptance Criteria:**
  1. Given two recorded expenses, when I click Export, then a file downloads containing a header row and one row per expense with amount, category and date
  2. Given the current filter, when I click Export, then only the filtered expenses are exported
  3. Given no expenses, when I click Export, then the file contains the header row only
- **Traces:** derives_from (TASK-006) | tested_by (TST-013, TST-014, TST-015) | supersedes (—) | superseded_by (—)

## Non-Functional Requirements

### REQ-101 — Dashboard renders 1,000 expenses quickly

- **Feature:** category-totals
- **Status:** draft
- **Since:** sprint 1
- **Changed:** sprint 1 — reclassified at FIX (DEC-006): metric moved from dashboard paint to the derivation cost
- **Type:** non-functional
- **Category:** performance
- **Metric:** time to compute the current-month per-category totals for 1,000 expenses
- **Target:** < 200 ms for 1,000 expenses (derivation cost)
- **Measurement:** automated timing of `totalsByCategory` over 1,000 seeded expenses (TST-004); the jsdom dashboard render is logged as a non-gating diagnostic (jsdom is not the reference machine)
- **Priority:** Must
- **Traces:** derives_from (TASK-003) | tested_by (TST-004) | supersedes (—) | superseded_by (—)

### REQ-102 — Forms are operable with the keyboard only

- **Feature:** expense-edit
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** usability
- **Metric:** keyboard operability of the add and edit forms
- **Target:** every field is reachable by Tab, values typeable, and the form submittable, with no mouse use; focus is visibly indicated
- **Measurement:** Testing Library interaction tests that use only keyboard events (`userEvent.tab`/`type`/`keyboard`)
- **Priority:** Should
- **Traces:** derives_from (TASK-006) | tested_by (TST-016 — PARTIAL: reachability/typing/submit; "focus is visibly indicated" not jsdom-verifiable, RVW-098) | supersedes (—) | superseded_by (—)

### REQ-103 — Corrupt stored data never breaks the page

- **Feature:** expense-list
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** reliability
- **Metric:** behaviour of the load boundary on malformed input
- **Target:** a missing key, non-array JSON, or rows failing validation, all yield an empty/validated list — no thrown error, no white screen
- **Measurement:** unit tests feeding `{}`, `"hello"`, `null`, `42` and mixed good/bad rows to `loadExpenses` and rendering the dashboard
- **Priority:** Must
- **Traces:** derives_from (TASK-003) | tested_by (tests/storage.test.ts (existing)) | supersedes (—) | superseded_by (—)

### REQ-104 — CSV export of 1,000 expenses is fast

- **Feature:** expense-export
- **Status:** draft
- **Since:** sprint 1
- **Changed:** —
- **Type:** non-functional
- **Category:** performance
- **Metric:** time to generate the CSV blob for the current data set
- **Target:** < 300 ms for 1,000 expenses
- **Measurement:** automated timing test on a seeded set of 1,000 expenses
- **Priority:** Could
- **Traces:** derives_from (TASK-006) | tested_by (TST-017) | supersedes (—) | superseded_by (—)

## Retired Requirements

_None yet._

## Traceability Matrix

| Req ID  | Feature         | Since    | Design | Tests | Status | Superseded by |
|---------|-----------------|----------|--------|-------|--------|---------------|
| REQ-001 | category-totals | sprint 1 | DES-002 | TST-001..006 | draft  | —             |
| REQ-002 | expense-edit    | sprint 1 |        |       | draft  | —             |
| REQ-003 | expense-filter  | sprint 1 |        |       | draft  | —             |
| REQ-004 | expense-export  | sprint 1 |        |       | draft  | —             |
| REQ-101 | category-totals | sprint 1 | DES-002 | TST-004 | draft  | —             |
| REQ-102 | expense-edit    | sprint 1 |        | TST-016 (partial) | draft  | —             |
| REQ-103 | expense-list    | sprint 1 | —       | existing | draft  | —             |
| REQ-104 | expense-export  | sprint 1 |        | TST-017 | draft  | —             |

## Quality Coverage Matrix

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | yes      | REQ-101, REQ-104 | — |
| Security          | no       | —            | Accepted: single-user, offline, no server, no accounts (v0.1 "Why" in README) |
| Reliability       | yes      | REQ-103      | — |
| Usability         | yes      | REQ-102      | Error-message clarity defined by REQ-002 AC2 |
| Maintainability   | partial  | REQ-101..104 | Coverage target tracked by TASK-002 |
| Accessibility     | yes      | REQ-102      | Contrast / screen-reader support not specified — defer |
| Compatibility     | no       | —            | Browsers/platforms not specified — defer to a later sprint |

## Open Questions

- **OQ-001** — Where does editing happen: inline on the dashboard list, or a dedicated edit page (`/edit/:id`)?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "Dedicated /edit/:id page that reuses ExpenseForm (consistent with /add, keyboard-friendly, testable)"
  - answered_by: user
  - confidence: High
  - traces: [DEC-003]
- **OQ-002** — CSV export: exact columns and delimiter, and should the export honour the active filter?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-004
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "columns amount,category,date; comma delimiter; ISO dates; export honours the active filter"
  - answered_by: user
  - confidence: High
  - traces: []
- **OQ-003** — Is the filter state ephemeral (reset on reload) or persisted in localStorage?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-003
  - resolved_at: "2026-12-10"
  - resolved_in: DESIGN
  - answer: "Ephemeral — React component state, reset on reload (no storage key, no migration)"
  - answered_by: user
  - confidence: High
  - traces: []
