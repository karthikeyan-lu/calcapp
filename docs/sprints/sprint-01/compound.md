---
gse:
  type: compound
  sprint: 1
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Capitalization — Sprint 1

## Axe 1: Project Capitalization

### What Went Well
- Four red→green atdd pairs across three task branches; every fix began with a failing test.
- Independent review perspectives converged: the read-side date guard (RVW-015) and the REQ-101
  measurement (RVW-018/044) were each raised by two reviewers.
- Extracting the framework-free `src/selectors.ts` (DEC-004) made the derivation cheap to test —
  `totalsByCategory` is at 100% coverage and the REQ-101 timing test is stable.
- Merged `main`: 67/67 tests, 99.09% statements / 100% branch.

### What Could Be Improved
- Artefacts drifted from scope: `design.md`/`reqs.md` still advertised deferred contracts, and two
  documents traced deferred REQs (RVW-016/017/019/042).
- `plan.yaml` budget went stale and DEC-005 cited a non-existent decision (RVW-039/040).
- The declared e2e test (TST-006) was never RED (RVW-043); the render-perf requirement was measured
  in jsdom, which is not the reference machine (RVW-044 → DEC-006).

### Patterns Discovered
- **Pure derivation module:** keep framework-free logic in its own module (`selectors.ts`) and test
  it directly; pages stay thin. Reusable for the deferred filter/export features.
- **Shared boundary predicate:** one `isIsoDate` shared by the write guard and the read guard keeps
  `validateExpense` and `isStoredExpense` provably identical (RVW-015).

### Best Practices Confirmed
- Independent, read-only review sub-agents catch cross-cutting issues a single reviewer misses.
- Surface storage failures instead of swallowing them (`saveExpenses → boolean`).

### Learning Notes Generated
- None this sprint (see Axe 3 for proposed LEARN items).

### Technical Debt
- TASK-004 (triage the 6 LOW v0.1 review findings) remains in the backlog pool.
- Deferred to a successor sprint: REQ-002 (edit), REQ-003 (filter), REQ-004 (export), REQ-102, REQ-104.

## Axe 2: Methodology Capitalization

- Observations collected: **7** (from review.md, decisions.md, plan-summary.md, conversation).
- Themes: **3** (+1 minor): T1 scope-cut hygiene, T2 state-file integrity, T3 worktree tooling.
- Route chosen: **local export** → `docs/sprints/sprint-01/methodology-feedback.md`
  (GitHub ticket proposals hidden — `github.enabled: false`).
- Workflow ledger: 2 raw observations from 2 axes condensed into 2 summary entries for cross-sprint
  trend analysis.

## Axe 3: Competency Capitalization

- **Learning notes:** the user worked through the full LC01→LC02→LC03 cycle (adopt → collect → assess
  → plan → reqs → design → preview → tests → produce → review → fix → deliver → compound).
- **Competency map updated** (`profile.yaml`): `gse-one-method` → practiced; `atdd` → practiced;
  `worktree-git` → explained.
- **Proactive LEARN proposals:** (1) "Review & adversarial verification (P16)" — the sprint's
  highest-yield step; (2) "Writing measurable NFRs" — REQ-101 needed reclassification.
