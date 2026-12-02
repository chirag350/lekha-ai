import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { sessionUser, businessFor } from "@/lib/session";
import { returnPdfFile } from "@/engine/flows/returns";
import { getFile } from "@/lib/storage";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string; format: string }> }) {
  const user = await sessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id, format } = await ctx.params;
  const r = await db.query.gstReturns.findFirst({ where: eq(t.gstReturns.id, id) });
  if (!r) return new Response("Not found", { status: 404 });
  const biz = await businessFor(user, r.businessId);
  if (!biz || biz.id !== r.businessId) return new Response("Not found", { status: 404 });
  if (format === "gstr1.json") {
    const j = (r.data as { gstr1Json?: unknown }).gstr1Json;
    if (!j) return new Response("Add your GSTIN first", { status: 409 });
    return new Response(JSON.stringify(j, null, 2), { headers: { "content-type": "application/json", "content-disposition": `attachment; filename="GSTR1_${r.period}.json"` } });
  }
  const key = await returnPdfFile(r, biz);
  return new Response(new Uint8Array(await getFile(key)), { headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="GSTR-3B-${r.period}.pdf"` } });
}
