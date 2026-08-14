# Customer Brief — How-To

A quick-reference guide for the `customer-brief` skill and `customer-brief-agent`
agent. These generate a factual, three-line brief for one contact (name, contact
info, deal status) from the Launchpad Philly CRM database.

Related files:
- Agent: [.claude/agents/brief-agent.md](agents/brief-agent.md) (`customer-brief-agent`)
- Skill: [.claude/skills/customer-brief-standards/SKILL.md](skills/customer-brief-standards/SKILL.md) (`customer-brief`)
- Underlying script: `scripts/customer-brief.ts`

## Prerequisites (one-time, per machine)

1. Clone the repo and run `pnpm install`.
2. Copy `.env.example` to `.env` if you don't already have one.
3. Make sure Docker Desktop is running, then `pnpm db:up` to start Postgres.
4. `pnpm db:push && pnpm db:seed` if the database is empty.

## Running a customer brief, two ways

### Option A — ask Claude Code directly (easiest)

Type something like:
- *"Give me a customer brief for Maria Alvarez"*
- *"Can I get the client brief agent to summarize contact cl9x...?"*

Claude will recognize this matches the `customer-brief` skill / `customer-brief-agent`
and run it for you — no command syntax to remember.

### Option B — run the script yourself (useful for testing without Claude)

By name:
```bash
pnpm tsx scripts/customer-brief.ts "Maria Alvarez"
```

By contact id:
```bash
pnpm tsx scripts/customer-brief.ts "cl9x..."
```

## What to expect

- **One clean match** → 3 lines: name/company, contact info, deal summary.
  ```
  Maria Alvarez — Sunrise Bakery
  maria@sunrisebakery.com · 215-555-0142
  2 deals, $1,137.00 total, furthest stage: Qualified
  ```
- **No match** → a plain "no contact found" message.
- **Multiple matches** (e.g. searching just "a") → a list of candidates with
  their ids; re-run with a more specific name or paste the exact id from that
  list.

## What this tool will never do (by design)

These are hard boundaries baked into the agent/skill, not just suggestions:

- Won't create, edit, or delete any contact or deal — **read-only only**.
- Won't guess between ambiguous matches — it lists candidates and stops.
- Won't send data anywhere outside your session (no emails/webhooks/APIs).
- Won't dump the whole customer table — **one contact per request only**.

If you need something this doesn't cover (bulk export, editing a contact,
etc.), that's a deliberate boundary, not a bug — it calls for a new,
separately-reviewed tool rather than stretching this one.
