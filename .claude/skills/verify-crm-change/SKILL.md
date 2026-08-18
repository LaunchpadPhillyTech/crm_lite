---
name: verify-crm-change
description: Run CRM Lite's mechanical verification gate (lint + build) and summarize the result. Use before marking any ticket done, or when asked to "verify", "check the build", or "is this ready".
---

# Verify a CRM Lite change

This repo has no test suite — `pnpm build` is the type/compile gate (it runs
`tsc` in strict mode via `next build`).

1. Run `pnpm lint`. Report any errors verbatim; warnings are non-blocking but
   worth mentioning if new.
2. Run `pnpm build`. This also regenerates the Prisma client — a failure here
   can mean a real type error or a stale `lib/generated/prisma` client.
3. If both pass, remind the user to also run `pnpm dev` and click through the
   feature in the browser — lint/build catch compile errors, not broken
   behavior.
4. If either fails, quote the first error with its file and line, and stop —
   don't attempt to guess-fix ticket logic as part of verification; that's the
   `crm-ticket-builder` agent's job, not this skill's.

Do not run `pnpm db:reset` or `pnpm db:push` as part of verification — those
mutate the local database and are out of scope for a lint/build check.
