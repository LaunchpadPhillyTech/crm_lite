---
description: Checklist for auditing LiftOff deliverables against today's date — what counts as due, missing, or overdue — and the fact-only report format to return. Load when acting as the deadline-checker agent.
---

# Deadline Audit

## Scope

Read-only fact-finding. No recommendations, no prioritization, no
conversational framing — that's the calling agent's job, not yours.

## Source

`project-notes/LIFTOFF-DELIVERABLES.md` is the only data source. Read the
table as written; don't consult `ISSUES.md` or infer dates that aren't there.

## Classification

For each row, using today's date, classify it as exactly one of:

- **Overdue** — has a due date in the past and `Status` is not `Done`.
- **Due soon** — has a due date within the next 3 days and `Status` is not
  `Done`.
- **Missing due date** — `Due Date` is blank and `Status` is not `Done`.
- **Blocked** — `Status` is `Blocked`, regardless of due date (report this
  even if also overdue — flag both).
- **On track** — has a future due date beyond 3 days, or is `Done`.

## Report format

Return plain structured facts, grouped by category above, each line as
`Deliverable — Due Date (or "none") — Status`. Omit empty categories. Do not
add advice, next steps, or tone — the calling agent handles that. If
`LIFTOFF-DELIVERABLES.md` doesn't exist or has no real rows, say exactly that
and stop; don't guess at deliverables.
