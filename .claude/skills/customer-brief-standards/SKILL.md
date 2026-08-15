---
name: customer-brief-standards
description: Formats a Launchpad Philly Contact record (by name or id) into a three-line brief — who they are, how to reach them, and their deal status. Use when the user asks for a customer/client brief, summary, or snapshot from Launchpad Philly.
---

# Client Brief Process
Generate a 3-line customer brief from the Launchpad Philly database.

When invoked with an argument `<query>` (a contact name, partial name, or cuid id):

1. Run: `pnpm tsx scripts/customer-brief.ts "<query>"` from the Launchpad Philly
   project root.
2. Relay the script's stdout to the user exactly as printed — no added
   commentary, no reformatting, no extra lines.
3. If the script reports no match or multiple matches, relay that message
   as-is and stop. Do not guess which contact was meant.
4. Never fabricate contact or deal data that didn't come from the script's
   output.
5. This is read-only and single-contact only — never chain it into a loop
   to dump every contact, and never suggest using it to modify data.
