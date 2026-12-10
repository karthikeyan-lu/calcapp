---
gse:
  type: test-report
  sprint: 3
  branch: gse/sprint-03/feat/low-findings
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-007, RVW-075, RVW-095]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004]
    decided_by: [TCP-004]
---

# Test campaign — sprint 3, `feat/low-findings` branch

## Why this report exists

RVW-075 (test-strategist): sprint 2 had per-task reports only, so the cross-sprint
regression baseline was not comparable. This records **one full-suite run of this feature
branch**.

**Correction (RVW-095):** an earlier version of this file was titled the "merged integration
baseline" and claimed a run "on the integrated tree". That was **false** — no merge has
occurred (`git diff 66350a6 gse/sprint-03/integration` is empty). This report now names the
tree it actually measures. The **true merged-integration baseline is produced at DELIVER**,
after both task branches are merged.

## Command

```
npm run test:coverage      # canonical run (§6.3) — this feature branch, coverage on
npm run test:run           # 13 files / 92 tests, all green
npm run lint               # clean
npm run build              # tsc -b + vite build — green (RVW-080)
```

## Result — `gse/sprint-03/feat/low-findings`

| Metric | Value |
|--------|-------|
| Test files | 13 passed / 13 |
| Tests | **92 passed / 92** |
| Statements | **99.39 %** |
| Branches | **99.09 %** |
| Functions | 100 % |
| Lint | clean |
| Build (`tsc -b` + `vite build`) | green |

This branch alone. It does **not** include TASK-008's `tests/keyboard.test.tsx` (3) or the
TASK-008 additions to `tests/selectors.test.ts` (1); the merged tree is expected to be
**~96 tests / 13–14 files**. That is why RVW-075 is only **partial** until DELIVER.

## Baseline comparability

| Run | Tests | Statements | Branch | Tree |
|-----|-------|-----------|--------|------|
| Sprint 2 (v0.3, delivered) | 86 | 99.37 % | 98.09 % | `main` |
| Sprint 3 (this report) | 92 | 99.39 % | 99.09 % | `feat/low-findings` |
| Sprint 3 (merged) | ~96 | — | — | produced at DELIVER |

The sprint-2 number is reproduced from its own campaign artefact. The rows are comparable
only in shape (same command); the merged row arrives at DELIVER.

## Campaign gate note

Per RVW-080, `npm run build` is part of the campaign gate alongside `test:run` and `lint`;
all three are green above.

## Known non-gating limit

`tests/CategoryTotals.test.tsx` keeps a 1,000-expense render diagnostic. Its elapsed time is
logged, not asserted (jsdom is not REQ-101's reference machine); the row count **is**
asserted, scoped and exact (RVW-096).
