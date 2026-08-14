import "dotenv/config";
import { formatCents, formatDate, STAGE_LABELS, STAGE_ORDER } from "../lib/format";
import { lookupContact } from "./lib/lookup-contact";

// Deals in these stages are done — never worth a "should we call them" flag.
const CLOSED_STAGES = new Set(["WON", "LOST"]);
const IDLE_DAYS_THRESHOLD = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

async function main() {
  const query = process.argv[2];
  if (!query) {
    console.error('Usage: tsx scripts/customer-brief-signals.ts "<name or contact id>"');
    process.exit(1);
  }

  const result = await lookupContact(query);

  if (result.status === "not_found") {
    console.log(`No contact found matching "${result.query}".`);
    return;
  }

  if (result.status === "ambiguous") {
    console.log(`Multiple contacts match "${result.query}" — be more specific:`);
    for (const c of result.matches) {
      console.log(`  - ${c.name} (${c.company ?? "no company"}) [${c.id}]`);
    }
    return;
  }

  const contact = result.contact;
  const dealCount = contact.deals.length;
  const totalCents = contact.deals.reduce((sum, d) => sum + d.valueCents, 0);
  const stageOrder: readonly string[] = STAGE_ORDER;
  const furthestStage = contact.deals.reduce<string>(
    (furthest, d) => (stageOrder.indexOf(d.stage) > stageOrder.indexOf(furthest) ? d.stage : furthest),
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
  console.log(buildSuggestedAction(contact.deals));
}

function buildSuggestedAction(
  deals: { title: string; stage: string; updatedAt: Date; expectedCloseDate: Date | null }[],
) {
  const now = new Date();
  const openDeals = deals.filter((d) => !CLOSED_STAGES.has(d.stage));

  if (openDeals.length === 0) {
    return "Suggested action: none — no active deals.";
  }

  // Overdue expected-close-date is the stronger signal; check it across all
  // open deals before falling back to plain idle time.
  const overdue = openDeals.find((d) => d.expectedCloseDate && d.expectedCloseDate < now);
  if (overdue) {
    return `Suggested action: call — "${overdue.title}" was expected to close ${formatDate(overdue.expectedCloseDate)}, still in ${STAGE_LABELS[overdue.stage]}.`;
  }

  const idle = openDeals
    .map((d) => ({ deal: d, idleDays: Math.floor((now.getTime() - d.updatedAt.getTime()) / MS_PER_DAY) }))
    .filter(({ idleDays }) => idleDays > IDLE_DAYS_THRESHOLD)
    .sort((a, b) => b.idleDays - a.idleDays)[0];
  if (idle) {
    return `Suggested action: call — "${idle.deal.title}" has been idle ${idle.idleDays} days in ${STAGE_LABELS[idle.deal.stage]}.`;
  }

  return "Suggested action: none — no deals are overdue or stalled.";
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
