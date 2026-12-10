---
gse:
  type: methodology-feedback
  sprint: 1
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
---

# Methodology feedback — Sprint 1

## Summary

Sprint 1 ran the full GSE-One cycle in Full mode (adopt → … → deliver) and surfaced three
methodology themes, all about keeping the project's *record* as trustworthy as its *code*:
artefact/scope drift, state-file integrity, and worktree tooling. Seven observations were
consolidated into three themes (+ one minor).

## T1 — Scope-cut hygiene (MEDIUM)

**Observations**
- `design.md` kept advertising `filterExpenses`, `toCsv` and the `/edit/:id` route as in force after
  DEC-005 deferred them; `reqs.md` did not mark the five deferred REQs. (RVW-019, RVW-042)
- TASK-001's produce doc and the TCP-002 campaign declared `implements: [REQ-002, …]`, but no code
  implemented REQ-002 — a false trace to a deferred requirement. (RVW-016, RVW-017)

**Proposed improvement**
When a sprint defers approved scope, annotate the requirements/design artefacts **and** retarget the
affected traces in the same pass, so no artefact claims to implement deferred work.

## T2 — State-file integrity (MEDIUM)

**Observations**
- `plan.yaml` budget was internally inconsistent and stale (`consumed: 7` while tasks summed to 10),
  and DEC-005 justified its deferral with "within its 10-point budget" — contradicted by the file.
  (RVW-039)
- DEC-005's rationale cited "the earlier decision to keep v0.2 implementation for a later sprint",
  but no such decision existed in the journal. (RVW-040)

**Proposed improvement**
The orchestrator should recompute orchestrator-owned YAML (budget, cursors) from `backlog.yaml` at
each transition, and DECs should be required to cite a real prior DEC (or none).

## T3 — Worktree tooling (MEDIUM)

**Observations**
- `.worktrees/**` in the coverage `exclude` matched the whole root when the project **is** a GSE
  worktree, so the coverage report came out empty (0%, no rows). (RVW-038, TASK-002 finding)
- A `node_modules` symlink into a worktree breaks Vitest's v8 coverage instrumentation.
- The config fix was initially added only on the branch where coverage was measured.

**Proposed improvement**
Ship a worktree-safe coverage config by default (`include: ['src/**']`, worktree-conditional
exclude) and document that coverage needs real (`npm ci`) dependencies in a worktree.

## Minor — Acceptance-test discipline (LOW)

- TST-006 was declared an e2e flow but implemented only as a conditional-render check, and passed
  before the feature existed (never RED). (RVW-043)
- Proposed: verify every declared e2e test fails before the feature, per atdd.

## Sources

`docs/sprints/sprint-01/review.md` (RVW-016, 017, 019, 038, 039, 040, 042, 043),
`docs/sprints/sprint-01/plan-summary.md`, `.gse/decisions.md` (DEC-005, DEC-006).
