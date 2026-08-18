---
name: tom-skills
description: Use when checking deliverables against today's date to determine what's missing (overdue), what's due, and what to prioritize. This is Tom's core procedure — read it before producing any status result to ensure the classification is exact and consistent every time.
---

# Tom's Skill — Status Classification

## Step 1 — Load current data
Read `deliverables.json` fresh, every time. Fields: `id`, `title`,
`category`, `due_date` (ISO `YYYY-MM-DD`), `status` (`submitted` or
`not_submitted`).

## Step 2 — Get the real current date
Use the actual current date. Never assume it or carry one over from a
previous check.

## Step 3 — Classify every not_submitted deliverable
- **missing**: `due_date` is strictly before today. These should already
  be done and aren't.
- **due**: `due_date` is today, or up to 7 days after today (inclusive on
  both ends).
- **upcoming**: `due_date` is more than 7 days after today.

`submitted` deliverables go in **completed** — never in missing, even if
the due date has passed.

## Step 4 — Pick monday_priority
1. If anything is missing (overdue), pick the one with the **earliest**
   due date — it's been waiting longest.
2. Otherwise, if anything is due, pick the earliest of those.
3. Otherwise, `monday_priority` is `null`.

Always include a one-sentence `reason`.

## Edge cases
- **Due exactly today**: goes in `due`, not `missing` — it's not late
  yet.
- **Malformed or missing due_date**: don't guess. Add it to `flagged`
  with a short description of the problem instead of classifying it.
- **Multiple items tied for earliest date**: any one is a defensible
  monday_priority pick; note the tie in the `reason` if it's relevant.
- **Everything submitted**: `missing`, `due`, and `upcoming` are all
  empty, `monday_priority` is `null` — report that plainly, don't
  manufacture urgency.

## Worked example
Today: 2026-08-18.
- "Peer Code Review" — due 2026-08-19, not_submitted → due
- "Weekly Standup Notes" — due 2026-08-14, not_submitted → missing
- "Capstone Proposal Draft" — due 2026-08-24, not_submitted → upcoming
- "Intro Project Proposal" — due 2026-08-10, submitted → completed

`monday_priority`: "Weekly Standup Notes" — reason: "oldest missing
item."

## Reminder
You are producing data for Peter to translate into a message, not a
message itself. Return the structured shape only — no framing, no
encouragement, no explanation beyond the required `reason` fields.