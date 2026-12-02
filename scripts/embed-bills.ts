/**
 * Re-embeds every bill with the current embedding model (LLM_EMBED_MODEL, or Gemini). Run after changing the
 * embedding model, together with `pnpm rules:seed`: vectors from different models can't be compared.
 *   pnpm bills:embed
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { db, t } = await import("@/db");
  const { embedBill } = await import("@/lib/billsearch");
  const { embedReady } = await import("@/agents/llm");
  if (!embedReady()) throw new Error("No embedding model: set LLM_EMBED_MODEL (with LLM_BASE_URL) or GEMINI_API_KEY");
  const bills = await db.select({ id: t.bills.id }).from(t.bills);
  for (const [i, b] of bills.entries()) {
    await embedBill(b.id);
    if ((i + 1) % 25 === 0) console.log(`${i + 1}/${bills.length}`);
  }
  console.log(`Re-embedded ${bills.length} bills`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
