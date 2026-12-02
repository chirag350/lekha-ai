import { and, eq, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { embed } from "@/agents/gemini";
import { env } from "@/lib/env";

type BillLike = Pick<typeof t.bills.$inferSelect, "kind" | "docType" | "partyName" | "partyGstin" | "invoiceNo" | "invoiceDate" | "items" | "totalPaise">;

/** The text a bill is searched by: who, what, when, how much. */
export function billText(b: BillLike): string {
  return [
    b.docType ?? b.kind, b.partyName, b.partyGstin, b.invoiceNo, b.invoiceDate,
    ...b.items.map((i) => `${i.description}${i.hsn ? ` HSN ${i.hsn}` : ""}`),
    `total ${Math.round(b.totalPaise / 100)} rupees`,
  ].filter(Boolean).join(" · ");
}

/** Stores the bill's 768-dim Gemini embedding. Quietly skipped without a Gemini key. */
export async function embedBill(billId: string) {
  if (!env.GEMINI_API_KEY) return;
  const b = await db.query.bills.findFirst({ where: eq(t.bills.id, billId) });
  if (!b) return;
  try {
    const [v] = await embed([billText(b)], "RETRIEVAL_DOCUMENT");
    if (v?.length) await db.update(t.bills).set({ embedding: v }).where(eq(t.bills.id, billId));
  } catch (e) { console.error("embed bill", e); }
}

export type BillHit = { id: string; partyName: string | null; invoiceNo: string | null; invoiceDate: string | null; totalPaise: number; kind: string | null };

/** Semantic search over one business's saved bills, with plain text matching as a backup. */
export async function searchBills(businessId: string, query: string, k = 5): Promise<BillHit[]> {
  const cols = { id: t.bills.id, partyName: t.bills.partyName, invoiceNo: t.bills.invoiceNo, invoiceDate: t.bills.invoiceDate, totalPaise: t.bills.totalPaise, kind: t.bills.kind };
  const mine = and(eq(t.bills.businessId, businessId), eq(t.bills.status, "confirmed"));
  if (env.GEMINI_API_KEY) {
    try {
      const [v] = await embed([query], "RETRIEVAL_QUERY");
      const vec = `[${v.join(",")}]`;
      const rows = await db.select(cols).from(t.bills)
        .where(and(mine, sql`${t.bills.embedding} is not null`, sql`${t.bills.embedding} <=> ${vec}::vector < 0.6`))
        .orderBy(sql`${t.bills.embedding} <=> ${vec}::vector`).limit(k);
      if (rows.length) return rows;
    } catch (e) { console.error("bill search", e); }
  }
  const like = `%${query.trim().replace(/[%_]/g, "")}%`;
  return db.select(cols).from(t.bills)
    .where(and(mine, sql`(${t.bills.partyName} ilike ${like} or ${t.bills.invoiceNo} ilike ${like} or ${t.bills.items}::text ilike ${like})`))
    .orderBy(sql`${t.bills.invoiceDate} desc nulls last`).limit(k);
}
