import { eq, isNull, and } from "drizzle-orm";
import { db, t } from "@/db";
import { newInboxCode } from "./mail";

/** The business's plus-address code, made on first use. */
export async function ensureInboxCode(businessId: string): Promise<string> {
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId), columns: { inboxCode: true } });
  if (biz?.inboxCode) return biz.inboxCode;
  for (let i = 0; i < 5; i++) {
    const code = newInboxCode();
    try {
      const [row] = await db.update(t.businesses).set({ inboxCode: code }).where(and(eq(t.businesses.id, businessId), isNull(t.businesses.inboxCode))).returning();
      if (row) return code;
      const again = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId), columns: { inboxCode: true } });
      if (again?.inboxCode) return again.inboxCode;
    } catch { /* code taken: try another */ }
  }
  throw new Error("could not make an inbox code");
}
