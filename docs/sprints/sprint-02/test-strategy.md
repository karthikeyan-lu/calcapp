---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  status: seeded
  carried_from: 1
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: []
    implements: []
    decided_by: []
---

# Test Definitions — Sprint 2 (seeded — strategy carried over)

## Test Strategy` and `## Test Data` carry over.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 45% / Integration 25% / E2E 15% / Acceptance 10% / Policy 5%
- **Coverage target:** 60% (config `testing.coverage.minimum`; tracked by TASK-002)
- **Framework:** Vitest 4 + Testing Library + jsdom (already installed)
- **Rationale:** (1) web frontend — component/integration tests through Testing Library give the best value per unit of effort; (2) the sprint's must-REQ (REQ-001) and its perf NFR (REQ-101) are **pure derivations**, ideal for cheap unit tests including the 1,000-expense timing check; (3) DEC-004 extracted a framework-free module boundary, which a policy test can guard cheaply.
- **Alternative considered:** test everything through the rendered UI only (skip the pure unit layer). Consequences — **Now:** fewer files, but every derivation is coupled to the DOM and the 1,000-expense perf check becomes slow/flaky; **3 months:** derived views (charts, summaries) each need a new brittle UI test; **1 year:** the domain layer stays untested on its own, slowing refactors. Rejected: the extract-to-`selectors` decision (DEC-004) exists precisely to avoid this.
- **Revisit when:** a new domain/sub-domain appears; a security-sensitive module is introduced (none today — offline, no auth); a HIGH quality gap opens; or the lifecycle mode changes.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint` → `npm run test:coverage` → `npm run build` on every push/PR (Node 22). In a fresh CI checkout the `.worktrees/**` exclude is inert.

## Test Data` carry over.

## Test Strategy

- **Domain:** web
- **Pyramid target:** Unit 45% / Integration 25% / E2E 15% / Acceptance 10% / Policy 5%
- **Coverage target:** 60% (config `testing.coverage.minimum`; tracked by TASK-002)
- **Framework:** Vitest 4 + Testing Library + jsdom (already installed)
- **Rationale:** (1) web frontend — component/integration tests through Testing Library give the best value per unit of effort; (2) the sprint's must-REQ (REQ-001) and its perf NFR (REQ-101) are **pure derivations**, ideal for cheap unit tests including the 1,000-expense timing check; (3) DEC-004 extracted a framework-free module boundary, which a policy test can guard cheaply.
- **Alternative considered:** test everything through the rendered UI only (skip the pure unit layer). Consequences — **Now:** fewer files, but every derivation is coupled to the DOM and the 1,000-expense perf check becomes slow/flaky; **3 months:** derived views (charts, summaries) each need a new brittle UI test; **1 year:** the domain layer stays untested on its own, slowing refactors. Rejected: the extract-to-`selectors` decision (DEC-004) exists precisely to avoid this.
- **Revisit when:** a new domain/sub-domain appears; a security-sensitive module is introduced (none today — offline, no auth); a HIGH quality gap opens; or the lifecycle mode changes.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint` → `npm run test:coverage` → `npm run build` on every push/PR (Node 22). In a fresh CI checkout the `.worktrees/**` exclude is inert.

## Unit Tests

### TST-001 — totalsByCategory groups current-month expenses by category

- **Validates:** REQ-001
- **Component:** `src/selectors.ts` → `totalsByCategory`
- **Scenario:** two Food expenses this month sum to one Food line
- **Given:** expenses 42.50 Food and 7.50 Food dated 2026-12-01 / 2026-12-05, month "2026-12"
- **When:** `totalsByCategory(expenses, "2026-12")`
- **Then:** `[{ category: "Food", total: 50 }]`
- **Edge cases:** a single expense; several categories at once
- **Level:** unit

### TST-002 — totalsByCategory excludes previous-month expenses

- **Validates:** REQ-001
- **Component:** `src/selectors.ts` → `totalsByCategory`
- **Scenario:** an expense dated last month is not counted
- **Given:** a Food expense dated 2026-11-15 and none in 2026-12
- **When:** `totalsByCategory(expenses, "2026-12")`
- **Then:** `[]` (the November expense is excluded)
- **Level:** unit

### TST-003 — totalsByCategory omits categories with no spend

- **Validates:** REQ-001
- **Component:** `src/selectors.ts` → `totalsByCategory`
- **Scenario:** empty categories are not listed
- **Given:** only Transport expenses this month
- **When:** `totalsByCategory(expenses, "2026-12")`
- **Then:** the result has exactly one entry (`Transport`); no Food/Housing/Leisure/Other entries
- **Edge cases:** no expenses at all → `[]`
- **Level:** unit

### TST-004 — totalsByCategory stays under 200 ms for 1,000 expenses

- **Validates:** REQ-101
- **Component:** `src/selectors.ts` → `totalsByCategory`
- **Scenario:** performance guard on a large data set
- **Given:** 1,000 generated expenses across all categories and several months
- **When:** `totalsByCategory(expenses, "2026-12")` is timed
- **Then:** elapsed < 200 ms (single O(n) pass, no per-row re-render)
- **Note:** REQ-101 was reclassified at FIX (DEC-006) to this derivation cost; the jsdom dashboard render is a non-gating diagnostic (jsdom ≠ the reference machine).
- **Level:** performance

## Integration Tests

### TST-005 — dashboard renders the per-category block from stored expenses

- **Validates:** REQ-001, REQ-103
- **Components:** `src/pages/Home.tsx` + `src/selectors.ts` + `src/storage.ts`
- **Scenario:** seeded `localStorage` → dashboard shows the category totals
- **Setup:** `localStorage.setItem("calcapp.expenses", ...)` with two Food + one Transport this month; frozen clock via `vi.setSystemTime`
- **Steps:**
  1. seed `localStorage`; render the exported `routes` at `/`
  2. read the "By category" block
- **Expected:** Food 50.00 € and Transport 7.50 € are shown; last month's expense is excluded
- **Teardown:** `tests/setup.ts` afterEach clears `localStorage` and restores mocks
- **Level:** integration

## E2E Tests

### TST-006 — user opens the dashboard and sees the month breakdown

- **Validates:** REQ-001
- **User flow:** navigate `/` → read the month total → read the category breakdown → follow a link to `/add`
- **Preconditions:** app rendered in `createMemoryRouter` with seeded data
- **Steps:**
  1. render at `/`; assert the month "Total" and the "By category" headings
  2. open `/add` and submit a new expense; assert the breakdown updates
- **Success criteria:** the breakdown reflects the stored data after the round trip
- **Level:** e2e
- **Note:** no browser runner in this sprint (`testing.visual.enabled: false`); this runs as a Testing Library page test, not Playwright.

## Policy Tests

### TST-007 — the derivation module is framework-free

- **Enforces:** `src/selectors.ts` must not import `react` / `react-dom` (no JSX, no hooks)
- **Source:** DEC-004 (framework-free derivation module)
- **Tool:** custom (grep/AST guard in Vitest, or an ESLint `no-restricted-imports` rule scoped to `src/selectors.ts`)
- **Traces:**
  - enforces: [DEC-004, DES-002]
- **Level:** policy

## Test Data

| Dataset             | Purpose                              | Location                          |
|---------------------|--------------------------------------|-----------------------------------|
| `seedExpenses(n)`   | 1,000-expense performance/perf check | `tests/selectors.test.ts` fixture |
| Two-month fixture   | month filtering (REQ-001 AC2)        | `tests/selectors.test.ts`         |
| Corrupt-payload set | load boundary (REQ-103)              | `tests/storage.test.ts` (exists)  |

## Coverage Map

| Requirement | Unit              | Integration | E2E     | Policy  | Risk   |
|-------------|-------------------|-------------|---------|---------|--------|
| REQ-001     | TST-001, 002, 003 | TST-005     | TST-006 |         | high   |
| REQ-101     | TST-004           |             |         |         | medium |
| REQ-103     | (existing)        |             |         |         | medium |
| DES-002     | TST-001..004      |             |         | TST-007 | medium |
| DEC-004     |                   |             |         | TST-007 | low    |

## Notes

- **Deferred:** REQ-002 (edit), REQ-003 (filter), REQ-004 (export) and REQ-102/104 are **not scheduled in sprint 1** — their TSTs are deferred to the sprint that implements them. REQ-103 already has tests (`tests/storage.test.ts`).
- **Regression tests (TASK-001):** each of RVW-3..RVW-6 gets a RED regression test written in PRODUCE (`testing.strategy: auto` → atdd).
- The 1,000-expense timing test is kept lenient (wall-clock) and re-run in CI to catch regressions.
