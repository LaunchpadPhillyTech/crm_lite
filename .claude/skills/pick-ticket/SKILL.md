---
name: pick-ticket
description: Pick the next ticket to work on from project-notes/ISSUES.md and record it in project-notes/STATUS.md. Use when starting work, when asked "what should I build next", or "pick a ticket".
---

# Pick a ticket

1. Read `project-notes/ISSUES.md` for the numbered list of starter tickets.
2. Read `project-notes/STATUS.md` to see if a ticket is already recorded
   under "Ticket I'm working on" and whether it looks finished (check for a
   corresponding change in `git status` / `git log`).
3. If no ticket is in progress, pick the next unclaimed one in list order
   unless the user names a specific ticket number.
4. Summarize the ticket back to the user in one or two sentences: what file(s)
   it touches and what "done" looks like.
5. Update `project-notes/STATUS.md`:
   - Fill in "Ticket I'm working on (from ISSUES.md)" with the ticket number
     and title.
   - Leave the status emoji as-is unless the user tells you to change it.
6. Hand off to implementation (the `crm-ticket-builder` agent) — this skill
   only selects and records, it does not write feature code.

Ground rule from `ISSUES.md`: one ticket at a time, get it working end-to-end
before moving to the next.
