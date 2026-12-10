---
gse:
  type: release
  sprint: 3
  version: v0.3.1
  tag: v0.3.1
  commit: f4be32a
  status: done
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    implements: [TASK-007, TASK-008]
---

# Release v0.3.1 — Sprint 3 (Live Validation Fixes)

## Overview

Sprint 3 is a **successor sprint** opened to clear the debt sprint 2 left behind: the 10 LOW
review findings and the two deferred non-functional verifications (REQ-102, REQ-104). It adds
**no new application features** — it hardens the existing v0.3 increment, so it ships as a
**patch** (`v0.3` → `v0.3.1`).

The sprint's own review then caught **15 further findings**, including a **HIGH integrity
defect in the sprint's own evidence** and a **code regression**; all 15 were fixed in one pass.

## What's New

### Fixed (sprint-2 debt, TASK-007)
- The 10 LOW findings **RVW-058/059/060/061/068/069/071/075/079/090** cleared: the component
  diagram edge, the `{month,category}` filter object, the extracted `src/download.ts`, the
  read-at-write edit, the labelled filter `<fieldset>`, Cancel-beside-Save, control styling +
  focus ring, the comparison baseline, the `isCategory` guard, and the mixed-month diagnostic.
- The local export path and **one dev dependency** (`@testing-library/user-event`, DEC-009).

### Verified (TASK-008)
- **REQ-102** (keyboard-only operability) — TST-016, keyboard events only (pointer-free).
- **REQ-104** (CSV export speed) — TST-017, the CSV **blob** for 1,000 expenses in < 300 ms.

### Bug Fixes (found by this sprint's own review, fixed before delivery)
- **RVW-094 (regression)** — `EditExpense` had frozen the row at mount, neutralising the
  sprint-2 `/edit/:id` param-reactivity fix; restored (+ a regression test).
- **RVW-095 (HIGH, integrity)** — a test report claimed a "merged integration baseline" that
  never ran; rewritten, and the real merged run is now recorded at delivery.
- **RVW-097/098** — the keyboard test no longer clicks (pointer-free) and REQ-102's "visible
  focus" clause is recorded as a jsdom limit rather than over-claimed.

## Quality Summary

| Metric | Value |
|--------|-------|
| Code coverage (statements) | **98.23 %** (98.21 % branch) on the merged `main` |
| Tests | **97 / 97 passing** · `npm run build` green · lint clean |
| Sprint-3 review findings | 15 raised (1 HIGH, 4 MEDIUM, 10 LOW) · **15 fixed** |
| Sprint-2 debt | 10 LOW findings fixed · REQ-102 (partial) + REQ-104 verified |
| Health score | 8.25 / 10 |
| Security findings | 0 |

## Known Issues

- **REQ-102 is partial**: keyboard reachability, typing and submit are verified; the "focus is
  visibly indicated" clause cannot be checked in jsdom (`:focus-visible`).
- **`EditExpense.tsx:30-31`** (the defensive `id === undefined` guard) is uncovered — the
  `/edit/:id` route always supplies an `id`, so the branch is unreachable by design.
- Deployment remains **optional** and pending: repo pushed to `karthikeyan-lu/calcapp`, but
  `~/ai4se/calcapp/.env` (trainer token) is still needed to run `/gse:deploy`.

## Sprint History

- **Sprint 3 goal:** clear the remaining review findings and verify the two deferred NFRs.
- **Delivered:** 2 tasks (TASK-007, TASK-008). Budget 3/10 pts.
- **Commits:** both branches squash-merged into `gse/sprint-03/integration` (1 conflict on the
  shared `test-strategy.md`, resolved), then `--no-ff` into `main` (`f4be32a`); tagged
  **v0.3.1**.
- **Process:** the REVIEW pass — run adversarially (P16) — found that the sprint's *evidence*
  was weaker than its *code*; the FIX pass corrected both.
