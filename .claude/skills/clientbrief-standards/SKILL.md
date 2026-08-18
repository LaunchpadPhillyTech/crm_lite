---
name: clientbrief-standards
description: Formats a CRM_Lite Contact record into a standardized three-line client brief. Use whenever a contact's name, email, phone, company, and notes need to be condensed into a short, consistently formatted summary.
---

Given a `Contact` record (`name`, `email`, `phone`, `company`, `notes`), produce
exactly three lines, in this order, with no extra lines before or after:

1. `<name> — <company>`
   If `company` is empty/null, just use `<name>`.
2. `<email> · <phone>`
   If either field is empty/null, drop it and keep the separator only between
   values that exist (e.g. just the email if there's no phone).
3. `<notes>`, trimmed to one line.
   If `notes` is empty/null, write `No notes on file.` — don't leave it blank
   and don't invent context that isn't in the record.

Rules:
- Never add a field that isn't on the `Contact` model (no industry, location,
  deal history, etc.) even if it would make the brief more useful.
- Never fabricate a value for a missing field — omit it per the rules above.
- Output only the three lines — no headers, no bullet points, no extra commentary.
