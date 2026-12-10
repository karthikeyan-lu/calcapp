---
gse:
  type: doc
  sprint: 1
  branch: gse/sprint-01/test/coverage-baseline
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: [TASK-002]
    implements: [REQ-103]
---

# Coverage baseline — Sprint 1

Measured with `npm run test:coverage` (Vitest 4, v8 provider) on the sprint-1 baseline.

```
All files         |   97.29 |   97.56 |   100 |   98.48 |
 src              |   98.03 |     100 |   100 |   97.91 |
  App.tsx         |     100 |     100 |   100 |   100   |
  ExpenseForm.tsx |     100 |     100 |   100 |   100   |
  expense.ts      |     100 |     100 |   100 |   100   |
  main.tsx        |       0 |     100 |   100 |     0   | 6
  money.ts        |     100 |     100 |   100 |   100   |
  storage.ts      |     100 |     100 |   100 |   100   |
 src/pages        |   95.65 |   83.33 |   100 |   100   |
  AddExpense.tsx  |     100 |     100 |   100 |   100   |
  Home.tsx        |   94.44 |   83.33 |   100 |   100   | 21
```

## Result vs target

- Statement coverage **97.29%** ≥ the configured minimum **60%** (`config.yaml → testing.coverage.minimum`) ✅
- Every `src/**/*.{ts,tsx}` file is accounted for (none missing from the table).
- `src/main.tsx` is 0% (the render entry point — not unit-tested; exercised by e2e/manual) — documented, not a gap that blocks DELIVER.
- `src/pages/Home.tsx` line 21 uncovered (the `id === undefined` early-return branch of `handleDelete`).

## Finding fixed while measuring (config)

The coverage `exclude` included `.worktrees/**`. When the project **is** a GSE worktree, that
glob matches the whole project root, so the report came out empty (0%, no rows). Fixed in `vite.config.ts`:
- `.worktrees/**` / `.gse-sandbox/**` are excluded **only outside** a worktree (`process.cwd()` check);
- an explicit `coverage.include: ['src/**/*.{ts,tsx}']` scopes the report to the source tree.

Root cause: a glob intended for the *main* checkout was active inside the task worktree, where it
matched every path. Evidence: in the worktree the report was empty (0%, no rows), while the same
suite in the **main checkout** produced a normal table (98.63% statements, 7 files — no `main.tsx`,
because the old config had no `include`); forcing a harmless exclude inside the worktree restored
the real numbers.

## Notes

- This baseline is taken on the sprint's integration base (v0.1 code). The two sprint branches
  (category-totals, review-findings) merge into the integration branch before DELIVER; re-run
  `npm run test:coverage` after the merges for the released figures.
- TASK-002's `code_coverage` records this **pre-sprint** baseline, not a post-merge figure
  (RVW-037); the released number is re-measured after the merges.
