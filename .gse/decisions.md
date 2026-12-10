# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

## Format

Each DEC-NNN entry follows this canonical structure — the single DEC format; activities and spec §11.2 — Format follow it. The `sprint:` field is REQUIRED — it lets `/gse:compound` Axe 2 filter entries by sprint.

### DEC-NNN — <Short title>

- **Sprint:** {NN}                           <!-- integer sprint number; `null` for pre-sprint-1 decisions (e.g., Intent Capture, Adopt Mode choices) -->
- **Type:** scope-shaping | architectural | methodology-deviation | behavioral | cosmetic
- **Tier:** Gate | Inform | Auto             <!-- per spec §P7 — Risk-Based Decision Classification -->
- **Date:** YYYY-MM-DD
- **Activity:** /gse:<activity>                <!-- the activity that raised the decision -->
- **Branch:** <branch name>                  <!-- optional -->
- **Decision:** <what was decided, one sentence>
- **Context:** <why this decision was needed — the situation that prompted it>
- **Options considered:** <if Tier=Gate: list the options presented to the user; otherwise: "not applicable (Inform/Auto tier)">
- **Chosen:** <the selected option>          <!-- Tier=Gate only -->
- **Excluded alternative:** <choice-Gates with P8 consequence analysis only: the credible option deliberately NOT offered + exclusion reason (spec §P8 — anti-framing rule); omit this line otherwise>
- **Rationale:** <why this option was chosen — link to requirements, constraints, or trade-offs>
- **Consequence horizon:**                   <!-- choice-Gates with P8 analysis: the CHOSEN option's horizons only; omit otherwise -->
  - **Now:** <immediate effect>
  - **3 months:** <medium-term effect>
  - **1 year:** <long-term effect>
- **Reversibility:** High cost | Medium cost | Low cost   <!-- Tier=Gate; omit otherwise -->
- **Review trigger:** <when to revisit this decision>     <!-- optional -->
- **Traces:**                                <!-- optional, lists of related artefact IDs -->
  - derives_from: [OQ-NNN | REQ-NNN | DES-NNN | ...]
  - impacts: [DES-NNN | TASK-NNN | ...]
  - supersedes: [DEC-NNN]
- **Status:** draft | accepted | superseded
- **Decided by:** user | agent

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

### DEC-001 — Adopt annotation scope (new artefacts only)

- **Sprint:** null
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:go (adopt)
- **Branch:** main
- **Decision:** Adopt CalcApp without annotating the 6 pre-existing Markdown artefacts; only new GSE artefacts receive traceability frontmatter.
- **Context:** CalcApp existed before GSE-One (no frontmatter); adopting it required choosing whether to retrofit traceability metadata onto hand-written docs (README.md, AGENTS.md, docs/plan.md, docs/review.md, docs/tracking.md, docs/plan-example.md).
- **Options considered:** Annotate all existing .md files · Annotate new artefacts only · Skip annotation entirely
- **Chosen:** Annotate new artefacts only
- **Rationale:** Non-destructive adoption — keeps the learner's hand-written day-2/day-3 documents intact while still giving every future GSE artefact traceability.
- **Consequence horizon:**
  - **Now:** existing docs unchanged; new artefacts carry frontmatter
  - **3 months:** pre-GSE docs remain without IDs, so traceability coverage starts from sprint 1
  - **1 year:** legacy docs may need a one-off annotation pass if full coverage is required
- **Reversibility:** Low cost
- **Status:** accepted
- **Decided by:** user

### DEC-002 — Lifecycle mode for CalcApp (Full)

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:go (adopt → Complexity Assessment)
- **Branch:** main
- **Decision:** Run CalcApp under GSE-One in **Full** lifecycle mode.
- **Context:** First /gse:go after adoption; no sprint defined, so the complexity assessment ran. CalcApp is a React SPA with CI/CD (`.github/workflows` + `Dockerfile`), an existing Vitest suite, and 20 direct dependencies.
- **Options considered:** Full · Lightweight · Micro
- **Chosen:** Full
- **Rationale:** CI/CD + existing tests + large dependency surface trigger the Full rule first-match; Full also matches the course's expected mode and is required to use DESIGN/PREVIEW/REVIEW/COMPOUND in later exercises.
- **Consequence horizon:**
  - **Now:** LC01→LC02→LC03, worktree isolation, 8 health dimensions, full REQS/TESTS + REVIEW guardrails
  - **3 months:** structured sprints with requirements-driven, review-gated delivery; richer methodology metrics
  - **1 year:** full traceability (REQ↔TST↔DEC) and accumulated health trends
- **Reversibility:** Medium cost — mode can be changed later via `/gse:go`, but downstream artefacts differ per mode
- **Status:** accepted
- **Decided by:** user

### DEC-003 — Edit an expense via a dedicated /edit/:id page

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Editing happens on a dedicated `/edit/:id` route that reuses `ExpenseForm`.
- **Context:** REQ-002 requires editing; OQ-001 asked where (inline vs dedicated page). Editing was absent in v0.1.
- **Options considered:** Dedicated `/edit/:id` page · Inline editing in the dashboard row
- **Chosen:** Dedicated `/edit/:id` page
- **Excluded alternative:** Inline row editing — not offered: it entangles list and form state and is harder to test/keyboard.
- **Rationale:** Consistent with the existing `/add` flow, reuses `ExpenseForm` unchanged, is keyboard-navigable and easy to test (mounts the exported `routes`), and gives a shareable URL.
- **Consequence horizon:**
  - **Now:** one new page component + one route; `ExpenseForm` reused as-is
  - **3 months:** if fields are added, add/edit stay in sync automatically
  - **1 year:** a list of per-record routes that scale to more edit operations
- **Reversibility:** Medium cost — moving to inline editing would rewrite Home's row rendering
- **Traces:**
  - derives_from: [OQ-001, REQ-002]
  - impacts: [DES-001]
- **Status:** accepted
- **Decided by:** user

### DEC-004 — Framework-free derivation module (src/selectors.ts)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:design
- **Branch:** gse/sprint-01/integration
- **Decision:** Per-category totals, filtering and CSV generation live in a pure module `src/selectors.ts`, with no React import.
- **Context:** REQ-001/003/004 add derived views over the expense list; the architect checklist favours a framework-free domain module when a heavy UI framework is in scope.
- **Options considered:** Pure `src/selectors.ts` module · Compute inline in the components
- **Chosen:** Pure `src/selectors.ts` module
- **Excluded alternative:** Compute the derivations inline in the components — not offered: it couples logic to React and blocks cheap unit tests.
- **Rationale:** Keeps pages thin and render-free logic unit-testable (including the REQ-101/104 performance measurements), avoids entangling derivations with React state.
- **Consequence horizon:**
  - **Now:** one new module + its unit tests; small import in Home
  - **3 months:** new derived views (charts, summaries) reuse the same module
  - **1 year:** a stable, framework-independent domain layer
- **Reversibility:** Low cost — inline the functions again if the module proves unnecessary
- **Traces:**
  - derives_from: [REQ-001, REQ-003, REQ-004]
  - impacts: [DES-002]
- **Status:** accepted
- **Decided by:** user

### DEC-005 — Defer the remaining v0.2 features to a later sprint

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:produce (scope reconciliation)
- **Branch:** gse/sprint-01/feat/category-totals
- **Decision:** Sprint 1 delivers only REQ-001 (per-category totals); REQ-002 (edit), REQ-003 (filter), REQ-004 (export), REQ-102 and REQ-104 are deferred to a later sprint.
- **Context:** Scope reconciliation of TASK-005 flagged 5 requirements (all `Since: sprint 1`) with no implementing task — the sprint was deliberately scoped to quality debt (TASK-001), requirements capture (TASK-003), a coverage baseline (TASK-002) and one feature (TASK-005).
- **Options considered:** Accept as deliberate · Amend the requirements (mark deferred) · Revert out-of-scope (not applicable — no additions)
- **Chosen:** Accept as deliberate
- **Excluded alternative:** Over-run the sprint budget to build the deferred features now — not offered: it would break the budget cap.
- **Rationale:** The requirements are correct and approved; they simply are not scheduled this sprint. The sprint goal was quality debt + requirements capture + one feature (TASK-005); with TASK-005 added the budget is fully consumed (10/10), so the remaining v0.2 features are deferred to a successor sprint rather than over-running it.
- **Consequence horizon:**
  - **Now:** sprint 1 stays coherent (REQ-001 delivered; others planned for a successor sprint)
  - **3 months:** the deferred features need their own sprint/tasks traced to their REQs
  - **1 year:** no loss — the REQs remain the source of truth until implemented
- **Reversibility:** Low cost — a successor sprint can pick any of these REQs up
- **Traces:**
  - derives_from: [REQ-002, REQ-003, REQ-004, REQ-102, REQ-104]
- **Status:** accepted
- **Decided by:** user

### DEC-006 — Reclassify REQ-101 from dashboard paint to derivation cost

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:fix
- **Branch:** gse/sprint-01/feat/category-totals
- **Decision:** REQ-101's metric becomes "time to compute the per-category totals for 1,000 expenses"; the jsdom dashboard render is a non-gating diagnostic.
- **Context:** FIX implemented the render measurement RVW-018/RVW-044 asked for; it measured ~500 ms under jsdom, failing REQ-101's `< 200 ms`. jsdom is not the "reference machine" the requirement names.
- **Options considered:** Reclassify the metric · Optimise (virtualise the 1,000-row list) · Mark REQ-101 unmet and defer
- **Chosen:** Reclassify the metric
- **Excluded alternative:** Virtualise the 1,000-row list to meet the paint budget — not offered: larger than TASK-005; deferred.
- **Rationale:** The framework-free derivation (`totalsByCategory`, one O(n) pass) is what is meaningfully measurable here and is verified by TST-004; browser paint depends on the machine and should be checked in a real browser, not jsdom. Optimising would need list virtualisation, larger than TASK-005.
- **Consequence horizon:**
  - **Now:** REQ-101 verified by the derivation-cost test; jsdom render logged as a diagnostic
  - **3 months:** a real-browser perf check (Playwright) can re-verify paint if large lists matter
  - **1 year:** if the list grows, virtualisation becomes a task traced to a refreshed REQ-101
- **Reversibility:** Low cost — restore the paint metric when a browser runner exists
- **Traces:**
  - derives_from: [REQ-101, RVW-018, RVW-044]
- **Status:** accepted
- **Decided by:** user

### DEC-007 — Dashboard defaults to the current month (view scope change)

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:produce
- **Branch:** gse/sprint-02/feat/deferred-v0-2-features
- **Decision:** The dashboard's list, total, breakdown and export default to the current month (month filter = this month, all categories); older expenses are reachable by clearing the month filter.
- **Context:** REQ-003 added a month/category filter; the v0.1 dashboard listed all expenses and scoped only the total to the month. A default had to be chosen (RVW-050/077/083).
- **Options considered:** Default to the current month · Default to All months · No filter (list all, as v0.1)
- **Chosen:** Default to the current month
- **Excluded alternative:** Default to "All months" — not offered because it would contradict the v0.1/REQ-001 "this month" total. Recorded here for auditability.
- **Rationale:** keeps the v0.1 "this month" view at open while the filter exposes any period; the empty state is now filter-aware ("No expenses match this filter" + "Show all months").
- **Consequence horizon:**
  - **Now:** a just-added expense dated in a prior month is hidden until the user clears the filter
  - **3 months:** users learn the filter; the empty-state action prevents the "data loss" reading
  - **1 year:** the default view is a deliberate, documented choice
- **Reversibility:** Low cost — change the default in `Home.tsx`
- **Traces:**
  - derives_from: [REQ-003, RVW-050, RVW-077, RVW-083]
- **Status:** accepted
- **Decided by:** user

### DEC-008 — Remove the tautological `formatAmount` non-breaking-space test

- **Sprint:** 2
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:task (TASK-004 triage)
- **Decision:** Delete the `expect(formatAmount(42.5)).not.toMatch(/\u00a0|\u202f/)` case (RVW-8).
- **Context:** The case was flagged tautological (RVW-8). Removing a test runs against AGENTS rule 1, so the exception is recorded (RVW-076/092).
- **Options considered:** Remove the case · Keep it · Replace with a direct separator assertion
- **Chosen:** Remove it
- **Excluded alternative:** Keep the guard as-is — not offered; the exact-string `toBe('42.50 €')` assertion above it already proves the separator.
- **Rationale:** the exact-string assertion is the real guard; the `not.toMatch` restated it. (Reviewers disagreed — RVW-076 — adjudicated here.)
- **Consequence horizon:**
  - **Now:** one fewer redundant assertion
  - **3 months:** if `formatAmount` ever moves to `Intl.NumberFormat`, the exact-string assertion still catches a changed separator
  - **1 year:** no loss
- **Reversibility:** Low cost — re-add the case
- **Traces:**
  - derives_from: [RVW-008, RVW-076, RVW-092]
- **Status:** accepted
- **Decided by:** user

### DEC-009 — Add `@testing-library/user-event` to verify REQ-102 (keyboard-only)

- **Sprint:** 3
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-10
- **Activity:** /gse:produce (TASK-008)
- **Branch:** gse/sprint-03/test/nfr-verification
- **Decision:** Add `@testing-library/user-event` as a **dev** dependency so REQ-102's keyboard-only operability is verified as specified.
- **Context:** REQ-102 (keyboard operability) names `userEvent.tab`/`type`/`keyboard` as its measurement, but the package was not installed; the keyboard test cannot be written faithfully without it. Adding a dependency is always Gate (config `decisions.always_gate`).
- **Options considered:** Add the user-event dev dependency (recommended) · No new dependency — fireEvent/focus approach · Defer REQ-102, do only REQ-104
- **Chosen:** Add the user-event dev dependency
- **Excluded alternative:** A `fireEvent`-only focus test — available but rejected: it cannot simulate real Tab traversal, so it would satisfy REQ-102 in name only (the weaker path under-states the risk).
- **Rationale:** matches REQ-102's own measurement; dev-only (not shipped); ~1 pt, within the sprint-3 budget (3/10).
- **Consequence horizon:**
  - **Now:** one dev dependency added; `package-lock.json` updated
  - **3 months:** tests assert genuine keyboard interaction; small dev-only supply-chain surface
  - **1 year:** standard Testing Library companion; low maintenance
- **Reversibility:** Low cost — remove the dependency and the test
- **Traces:**
  - derives_from: [REQ-102, TST-016]
- **Status:** accepted
- **Decided by:** user
