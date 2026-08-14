import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { formatCents } from "../lib/format";

const STAGE_ORDER = ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "WON", "LOST"];
const STAGE_LABELS: Record<string, string> = {
  LEAD: "Lead",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
};

// crm_lite ids are cuids — look like "c" + 20+ lowercase-alphanumeric chars
const CUID_RE = /^c[a-z0-9]{20,}$/i;

async function main() {
  const query = process.argv[2];
  if (!query) {
    console.error('Usage: tsx scripts/customer-brief.ts "<name or contact id>"');
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    const matches = CUID_RE.test(query)
      ? await prisma.contact.findMany({ where: { id: query }, include: { deals: true } })
      : await prisma.contact.findMany({
          where: { name: { contains: query, mode: "insensitive" } },
          include: { deals: true },
        });

    if (matches.length === 0) {
      console.log(`No contact found matching "${query}".`);
      return;
    }

    if (matches.length > 1) {
      console.log(`Multiple contacts match "${query}" — be more specific:`);
      for (const c of matches) {
        console.log(`  - ${c.name} (${c.company ?? "no company"}) [${c.id}]`);
      }
      return;
    }

    const contact = matches[0];
    const dealCount = contact.deals.length;
    const totalCents = contact.deals.reduce((sum, d) => sum + d.valueCents, 0);
    const furthestStage = contact.deals.reduce(
      (furthest, d) =>
        STAGE_ORDER.indexOf(d.stage) > STAGE_ORDER.indexOf(furthest) ? d.stage : furthest,
      STAGE_ORDER[0],
    );

    const line1 = `${contact.name}${contact.company ? ` — ${contact.company}` : ""}`;
    const line2 =
      [contact.email, contact.phone].filter(Boolean).join(" · ") || "no contact info on file";
    const line3 =
      dealCount === 0
        ? "No deals on file"
        : `${dealCount} deal${dealCount === 1 ? "" : "s"}, ${formatCents(totalCents)} total, furthest stage: ${STAGE_LABELS[furthestStage]}`;

    console.log(line1);
    console.log(line2);
    console.log(line3);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
