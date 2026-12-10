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
