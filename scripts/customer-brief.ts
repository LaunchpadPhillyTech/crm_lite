import "dotenv/config";
import { formatCents, STAGE_LABELS, STAGE_ORDER } from "../lib/format";
import { lookupContact } from "./lib/lookup-contact";

async function main() {
  const query = process.argv[2];
  if (!query) {
    console.error('Usage: tsx scripts/customer-brief.ts "<name or contact id>"');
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
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
