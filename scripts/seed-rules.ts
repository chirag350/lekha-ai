import { config } from "dotenv";
config({ path: ".env.local" });
import { sql } from "drizzle-orm";

async function main() {
  const { db, t } = await import("@/db");
  const { RULES } = await import("@/gst/rules-data");
  const { embed } = await import("@/agents/llm");
  let vectors: number[][] | null = null;
  try { vectors = await embed(RULES.map((r) => `${r.title}\n${r.body}`), "RETRIEVAL_DOCUMENT"); }
  catch (e) { console.warn("No embeddings (set LLM_EMBED_MODEL or GEMINI_API_KEY); full-text search will be used.", String(e).slice(0, 120)); }
  for (const [i, r] of RULES.entries()) {
    const row = { ...r, effectiveTo: r.effectiveTo ?? null, embedding: vectors?.[i] ?? null };
    await db.insert(t.gstRules).values(row).onConflictDoUpdate({ target: t.gstRules.code, set: row });
  }
  const [{ n }] = (await db.execute(sql`select count(*)::int as n from gst_rules`)) as unknown as [{ n: number }];
  console.log(`Rule library: ${n} rules`);
  process.exit(0);
}
main();
