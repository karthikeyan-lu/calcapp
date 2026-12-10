---
gse:
  id: TCP-003
  type: test-campaign
  title: "TASK-006 campaign — edit / filter / CSV export"
  sprint: 2
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  author: agent
  traces:
    derives_from: [TASK-006]
    implements: [REQ-002, REQ-003, REQ-004]
---

# Test Campaign TCP-003 — TASK-006

Gate: `npm run test:run` + `npm run lint` + **`npm run build`** (RVW-080 — build is now part of the gate).
Branch: `gse/sprint-02/feat/deferred-v0-2-features`
Result: **85 passed / 85** (12 files) · **100%** · ESLint clean · **`build` green** (`tsc -b` + `vite build`).

## Sprint-2 tests

| TST | Level | Validates | What it asserts (reinforced at FIX) |
|-----|-------|-----------|-------------------------------------|
| TST-008 | integration | REQ-002 | prefill → save → **storage holds the edit AND the dashboard list shows it** |
| TST-009 | integration | REQ-002 | invalid edit → `role=alert` **+ `aria-invalid`**; storage unchanged |
| TST-010 | unit | REQ-003 | filter by month |
| TST-011 | unit | REQ-003 | filter by category |
| TST-012 | integration | REQ-003 | filter controls restrict the list + total; **filter-specific empty state** |
| TST-013 | unit | REQ-004 | **two** expenses → header + one **LF-terminated** row each |
| TST-014 | unit | REQ-004 / RVW-028 | **all four** prefixes `= + - @`; **quote/escape** branch |
| TST-015 | integration | REQ-004 | export = header + filtered rows; **object URL revoked** |

## Notes

- The campaign previously recorded ✅ statuses not backed by their declared clauses (RVW-082); each test was
  strengthened to assert its own "Then".
- jsdom lacks `URL.createObjectURL`/`revokeObjectURL` — the harness stubs them via `vi.stubGlobal` (RVW-086);
  no `@ts-expect-error`.
- **Deferred verification (RVW-066/081):** REQ-102 (keyboard-only) and REQ-104 (CSV export timing) have no test yet.
