---
gse:
  type: release
  sprint: 1
  version: v0.2
  tag: v0.2
  commit: 02d27d4
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    implements: [TASK-001, TASK-002, TASK-003, TASK-005]
---

# Release v0.2 — Sprint 1

## Overview

Sprint 1 delivered **CalcApp v0.2**: per-category totals on the dashboard, plus the
quality work that underpins it — the four MEDIUM review findings from the v0.1 review
fixed, the v0.2 requirements captured as traceable REQs, and a test-coverage baseline.
Delivered on `main` as a `--no-ff` merge and tagged **v0.2**.

## What's New

### Features
- **Per-category totals on the dashboard** — the current month's total per category, derived
  in a framework-free module (`src/selectors.ts`). (TASK-005 · REQ-001)

### Improvements
- v0.2 **requirements captured** as 4 functional REQs + 4 measurable NFRs with Given/When/Then
  acceptance criteria. (TASK-003 · REQ-001..004, REQ-101..104)
- **Test-coverage baseline** and a worktree-safe coverage config (`coverage.include`, and the
  `.worktrees/**` exclude now conditional). (TASK-002 · REQ-103)

### Bug Fixes
- **Dates trimmed and validated** (ISO shape + real calendar date). (TASK-001 · RVW-3, RVW-4, RVW-27)
- **Storage I/O guarded**; a failed write is surfaced instead of silently losing the expense.
  (TASK-001 · RVW-5, RVW-14, RVW-36)
- **`crypto.randomUUID` fallback** for insecure contexts (plain HTTP / older Safari).
  (TASK-001 · RVW-6)

## Quality Summary

| Metric | Value |
|--------|-------|
| Code coverage (statements) | **99.09%** (100% branch) on the merged `main` |
| Tests | **67 / 67 passing** |
| Tests before delivery | TASK-001, TASK-002, TASK-005 — `test_evidence: pass` |
| Review findings open | **0** (33 raised: 2 HIGH, 15 MEDIUM, 16 LOW — all fixed) |
| Health score | 7.03 / 10 |
| Security findings | 0 HIGH/MEDIUM; 2 LOW noted (see Known Issues) |

## Known Issues

- **Deferred to a later sprint (DEC-005):** REQ-002 (edit), REQ-003 (filter), REQ-004 (export),
  REQ-102, REQ-104 — capturable in a successor sprint.
- **REQ-101 reclassified (DEC-006):** verified at the derivation cost; the browser dashboard paint
  is a non-gating diagnostic (jsdom is not REQ-101's reference machine) — a real-browser perf check
  is the suggested next step.
- **CSV export (RVW-028, LOW):** when REQ-004 is implemented, neutralize spreadsheet formula
  injection (cells beginning `=` `+` `-` `@`).

## Sprint History

- **Sprint 1 goal:** close v0.1 quality debt and capture requirements.
- **Delivered:** 4 tasks (TASK-001, TASK-002, TASK-003, TASK-005). Budget 10/10 pts.
- **Commits:** squash-merged `feat/category-totals`, `feat/review-findings`, `test/coverage-baseline`
  into `gse/sprint-01/integration`, then `--no-ff` into `main` (`02d27d4`).
