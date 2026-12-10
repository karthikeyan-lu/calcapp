# Learning note — Review & adversarial verification (GSE-One, sprint 1)

*Date: 2026-12-10 · Sprint: 1 · Mode: deep*

## Concept

GSE-One's **REVIEW** is not one reviewer but several **independent, read-only sub-agents** — a
code‑reviewer, security‑auditor, requirements‑analyst, architect, test‑strategist, ux‑advocate —
launched in parallel, plus a **devil's‑advocate** meta‑pass (P16) that challenges the agent's own
work. Each reads the diff with a fresh context, so they do not inherit the reasoning that produced
the code.

## Why it matters (evidence from sprint 1)

- Six perspectives raised **33 findings** on ~5 changed source files. Two MEDIUM issues were flagged
  **independently by two reviewers** (the read‑side date guard, and REQ‑101's measurement) — the
  convergence is exactly the signal a single reviewer would miss.
- The devil's advocate caught the highest‑severity issues: an **inaccurate "verified" claim**
  (`produce-TASK-001.md` said a failed save still showed the expense — it does not) and a
  **mis‑labelled coverage figure** (a pre‑sprint baseline presented as the sprint's).
- Because the reviewers are read‑only and isolated, they *find*; only the orchestrator *writes*
  `review.md`. Nothing they say is taken on trust — the orchestrator merges, deduplicates, assigns
  RVW‑ ids, and presents a Gate.

## Practical takeaway

Treat a "verified"/"confirmed" claim as a hypothesis to check, not a fact. The counter
`consecutive_acceptances` (P16) exists because accepting every Gate without challenge is
rubber‑stamping: at 6 acceptances this sprint the coach nudged toward a deliberate challenge.
