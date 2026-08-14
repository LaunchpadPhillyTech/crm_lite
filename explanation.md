# CRM Lite — Codebase Explanation 
# (Before name changes to Launchpad Philly)

## What this is

**CRM Lite** is a small, intentionally minimal Customer Relationship Management
app: it tracks **contacts** (a business's customers) and **deals** (potential
sales tied to a contact) that move through a sales **pipeline** of stages. It's
built as a teaching/starter repo — the stack is modern (Next.js App Router,
React 19, Prisma 7, Postgres) but the app itself is deliberately small and
unfinished in places, leaving room for follow-on work (see "What's missing /
what can be done" below).

There is no authentication, no payments, no email integration, and no test
suite — all out of scope by design so the project stays approachable.

## Purpose

The app answers two everyday small-business questions:

1. **"Who are my customers?"** — the Contacts section: a searchable-in-theory
   list of people/companies with contact info and notes.
2. **"What sales am I working on, and how close are they to closing?"** — the
   Pipeline section: a Trello-style board of Deals grouped by stage
   (`LEAD → QUALIFIED → PROPOSAL → NEGOTIATION → WON`/`LOST`).

Everything else in the codebase (formatting helpers, API routes, seed data)
exists to support those two views.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router, Next 16) + TypeScript |
| UI | React 19 Server Components + a few Client Components for forms |
| Styling | Plain CSS (`app/globals.css`) — no Tailwind/component library |
| Database | Postgres |
| ORM | Prisma 7, using the `@prisma/adapter-pg` driver adapter instead of Prisma's binary query engine |
| Data fetching | Server components call Prisma directly; only forms go through `/api/*` routes |

## Data model (`prisma/schema.prisma`)

Two models and one enum:

```prisma
enum DealStage {
  LEAD
  QUALIFIED
  PROPOSAL
  NEGOTIATION
  WON
  LOST
}

model Contact {
  id        String   @id @default(cuid())
  name      String
  email     String?  @unique
  phone     String?
  company   String?
  notes     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deals     Deal[]

  @@index([company])
}

model Deal {
  id                String    @id @default(cuid())
  title             String
  valueCents        Int
  stage             DealStage @default(LEAD)
  expectedCloseDate DateTime?
  contactId         String
  contact           Contact   @relation(fields: [contactId], references: [id], onDelete: Cascade)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  @@index([stage])
  @@index([contactId])
}
```

Notable design choices:

- **`valueCents` is an integer**, not a float — money is stored in cents to
  avoid rounding bugs. It's converted to a display string with
  `formatCents()` in [lib/format.ts](lib/format.ts), e.g. `formatCents(453200)` → `"$4,532.00"`.
- **Deleting a Contact cascades to its Deals** (`onDelete: Cascade`) — removing
  a customer removes their sales history rather than leaving orphaned rows.
- IDs are `cuid()`, not auto-increment integers — collision-resistant, sortable-ish, safe to generate client-side later if needed.
- Indexes exist on the columns the app actually filters/groups by: `company` (contact search/grouping), `stage` and `contactId` on `Deal` (pipeline board, contact-detail deal list).
- There is no migration history — schema changes are applied with `prisma db push`, not `prisma migrate dev`, so every fresh clone can sync straight to an empty database without replaying migrations. This is a deliberate simplification for a training repo, not an oversight.

## How data flows through the app

The project follows one consistent pattern everywhere:

- **Reading data**: Server Components (pages) import the shared Prisma client
  from [lib/prisma.ts](lib/prisma.ts) and query the database directly — no
  network round-trip to an API route needed at render time.
- **Writing data**: Client Components (forms) `fetch()` the REST-ish routes
  under `app/api/*`, then call `router.refresh()` so Next.js re-runs the
  server component's data fetch and the page reflects the change. There's no
  separate client-side state store (Redux, React Query, etc.) — the refresh
  *is* the state update mechanism.

### Example: adding a contact

[components/ContactForm.tsx](components/ContactForm.tsx) is a `"use client"` component. On submit it:

```tsx
await fetch("/api/contacts", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: form.get("name"),
    email: form.get("email") || null,
    phone: form.get("phone") || null,
    company: form.get("company") || null,
  }),
});
setSubmitting(false);
e.currentTarget.reset();
router.refresh();
```

That hits [app/api/contacts/route.ts](app/api/contacts/route.ts)'s `POST` handler:

```ts
export async function POST(request: NextRequest) {
  const body = await request.json();
  const contact = await prisma.contact.create({
    data: {
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      company: body.company || null,
      notes: body.notes || null,
    },
  });
  return NextResponse.json(contact, { status: 201 });
}
```

...which persists it via Prisma. `router.refresh()` then re-runs
[app/contacts/page.tsx](app/contacts/page.tsx)'s server-side `prisma.contact.findMany()` call, so the new
contact shows up in the list without a full page reload or manual cache update.

### Example: the pipeline board

[app/deals/page.tsx](app/deals/page.tsx) is a server component that fetches every deal with its
contact's name attached, then hands the array to a presentational component:

```tsx
const deals = await prisma.deal.findMany({
  include: { contact: { select: { name: true } } },
  orderBy: { createdAt: "desc" },
});

return (
  <>
    <h1>Pipeline</h1>
    <PipelineBoard deals={deals} />
  </>
);
```

[components/PipelineBoard.tsx](components/PipelineBoard.tsx) then buckets that flat array into one column
per stage, using the fixed stage ordering from `lib/format.ts`:

```tsx
export function PipelineBoard({ deals }: { deals: DealWithContact[] }) {
  return (
    <div className="pipeline">
      {STAGE_ORDER.map((stage) => {
        const stageDeals = deals.filter((d) => d.stage === stage);
        return (
          <div key={stage} className="pipeline-column">
            <h3>{STAGE_LABELS[stage]}</h3>
            {stageDeals.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
```

This is a classic "Kanban board" pattern: one enum (`DealStage`) drives both
the column layout and the styling (`.pipeline` in `app/globals.css` is a
6-column CSS grid), and adding a new stage to the enum + `STAGE_ORDER` /
`STAGE_LABELS` in `lib/format.ts` is enough to add a new column app-wide.

### Example: money and date formatting

[lib/format.ts](lib/format.ts) centralizes the two pieces of display logic every deal card needs,
so no component hand-rolls currency/date formatting:

```ts
export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
```

[components/DealCard.tsx](components/DealCard.tsx) uses both together: `` `${formatCents(deal.valueCents)} · closes ${formatDate(deal.expectedCloseDate)}` ``.

### Example: dynamic route params (Next.js 16 convention)

Every route that takes an `:id` — both pages and API handlers — follows the
same Next.js 16 requirement that dynamic params are async and must be
awaited before use. From [app/api/contacts/[id]/route.ts](app/api/contacts/[id]/route.ts):

```ts
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: { deals: true },
  });
  if (!contact) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(contact);
}
```

The contact-detail page ([app/contacts/[id]/page.tsx](app/contacts/[id]/page.tsx)) uses the same `await params`
pattern and calls Next's `notFound()` helper to render the framework's default
404 UI when the id doesn't exist, rather than duplicating that logic.

## Folder map

```text
prisma/schema.prisma   # data model (Contact, Deal, DealStage)
prisma/seed.ts         # deterministic demo data (12 contacts, 16 deals)
lib/prisma.ts          # Prisma client singleton (pg adapter, dev hot-reload safe)
lib/format.ts          # formatCents / formatDate / STAGE_LABELS / STAGE_ORDER
lib/generated/prisma/  # generated Prisma client — do not hand-edit
components/           # ContactList, ContactForm, PipelineBoard, DealCard
app/contacts/          # contacts list (+ add form) and contact detail pages
app/deals/             # pipeline board page
app/api/contacts/, app/api/deals/  # REST-ish CRUD routes (GET/POST/PATCH/DELETE)
app/layout.tsx         # root layout: nav (Contacts / Pipeline) + globals.css
app/globals.css        # all styling — CSS variables, cards, pipeline grid, forms
```

## API surface

| Route | Methods | Notes |
|---|---|---|
| `/api/contacts` | GET, POST | list all contacts (with deals), create one |
| `/api/contacts/[id]` | GET, PATCH, DELETE | one contact; DELETE cascades to its deals |
| `/api/deals` | GET, POST | list all deals (with contact), create one |
| `/api/deals/[id]` | GET, PATCH, DELETE | one deal |

All routes return the Prisma model JSON directly (no `{ data: ... }` envelope)
and skip request validation — malformed input (e.g. a missing `contactId`) will
surface as an unhandled 500 rather than a friendly 400, and there's no
`try/catch` around any Prisma call.

## Seed data (`prisma/seed.ts`)

`pnpm db:seed` wipes the `deal` and `contact` tables and recreates 12 fixed
small-business contacts (a bakery, a law firm, an HVAC company, etc.), then
generates 16 deals cycling deterministically through all six stages and eight
title templates using modulo arithmetic — no randomness, so re-seeding always
produces the exact same dataset. This makes the app's default state
predictable for demos and for grading student work against a known baseline.

## What's already implemented

- Full CRUD API for both Contacts and Deals.
- Contacts: list view, add-contact form, per-contact detail page showing that
  contact's deals.
- Deals: read-only Kanban pipeline board grouped by stage.
- Shared money/date formatting and stage metadata so the whole UI stays consistent.
- A dev-safe Prisma client singleton (avoids exhausting Postgres connections
  under Next.js hot reload).

## What's missing / what can be done next

The gaps below are exactly the kind of scoped, single-diff tasks this repo is
set up for (see `CLAUDE.md`'s "keep changes small and scoped" guidance):

- **No way to create or edit a Deal** in the UI — the API supports it
  (`POST /api/deals`, `PATCH /api/deals/[id]`), but there's no form and no
  `app/deals/[id]` detail/edit page.
- **No stage-change control** on a deal card — moving a deal through the
  pipeline currently requires calling the API directly (e.g. via `db:studio`
  or `curl`); a `<select>` on `DealCard` wired to `PATCH /api/deals/[id]` would
  close this gap.
- **No per-column value totals** on the pipeline board — `PipelineBoard`
  already has each stage's filtered array in hand, so summing `valueCents`
  per column is a small addition.
- **No contact search/filter** on the contacts list.
- **No client-side validation** beyond HTML5 `required`/`type=email` on
  `ContactForm`, and no `notes` field in that form despite the model
  supporting it.
- **No empty-state UI** — `.empty-state` is already defined in
  `app/globals.css` but unused; `ContactList` (and the pipeline columns)
  render nothing when there's no data instead of a friendly message.
- **No delete-with-confirmation flow** for contacts or deals in the UI (the
  DELETE endpoints exist and work).
- Inconsistent `null`-vs-`undefined` handling between the two PATCH routes:
  the contacts PATCH lets an explicit `null` clear a field, while the deals
  PATCH's `expectedCloseDate` falls back to `undefined` when falsy — so a
  close date can be set but never cleared through that endpoint.

## Conventions worth knowing before contributing

- Import the generated Prisma client as `@/lib/generated/prisma/client`, never
  `@prisma/client` — and never hand-edit anything under `lib/generated/prisma/**`
  (it's regenerated by `prisma generate` / the `postinstall` script).
- Add a Prisma `@@index` on any column you'll frequently filter or group by.
- Server components fetch via `prisma` directly; client components call
  `/api/*` and then `router.refresh()` — don't introduce a separate client
  state layer for this.
- Dynamic route params are async (`Promise<{ id: string }>`) — always
  `await params` before use, in both pages and route handlers.
- Don't rename `contactId` or `stage` without updating `prisma/seed.ts` too.
- Stick to `prisma db push` for schema sync — this project intentionally has
  no migration history so every fresh clone "just works."
