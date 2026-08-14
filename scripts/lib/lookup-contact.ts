import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../../lib/generated/prisma/client";

// crm_lite ids are cuids — look like "c" + 20+ lowercase-alphanumeric chars
const CUID_RE = /^c[a-z0-9]{20,}$/i;

export type ContactWithDeals = Prisma.ContactGetPayload<{ include: { deals: true } }>;

export type LookupResult =
  | { status: "not_found"; query: string }
  | { status: "ambiguous"; query: string; matches: ContactWithDeals[] }
  | { status: "found"; contact: ContactWithDeals };

/**
 * Shared read-only contact lookup used by every customer-brief script.
 * Matches by cuid if `query` looks like one, otherwise by case-insensitive
 * name substring. Never mutates data.
 */
export async function lookupContact(query: string): Promise<LookupResult> {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    const matches = CUID_RE.test(query)
      ? await prisma.contact.findMany({ where: { id: query }, include: { deals: true } })
      : await prisma.contact.findMany({
          where: { name: { contains: query, mode: "insensitive" } },
          include: { deals: true },
        });

    if (matches.length === 0) return { status: "not_found", query };
    if (matches.length > 1) return { status: "ambiguous", query, matches };
    return { status: "found", contact: matches[0] };
  } finally {
    await prisma.$disconnect();
  }
}
