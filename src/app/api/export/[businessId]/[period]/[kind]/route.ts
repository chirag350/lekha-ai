import { and, eq } from "drizzle-orm";
import { db, t } from "@/db";
import { sessionUser } from "@/lib/session";
import { registersXlsx, scrutinyPack, registers } from "@/lib/scrutiny";
import { csv } from "@/lib/xlsx";
import { audit } from "@/engine/ctx";

export const maxDuration = 60;

/** CA exports for one client and period: registers.xlsx, sales.csv, purchases.csv or the scrutiny pack (zip). */
export async function GET(_req: Request, { params }: { params: Promise<{ businessId: string; period: string; kind: string }> }) {
  const { businessId, period, kind } = await params;
  const user = await sessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.id, businessId) });
  if (!biz || !/^\d{4}-\d{2}$/.test(period)) return new Response("Not found", { status: 404 });
  const linked = user.role === "accountant" && !!(await db.query.accountantLinks.findFirst({ where: and(eq(t.accountantLinks.accountantId, user.id), eq(t.accountantLinks.businessId, biz.id)) }));
  if (!linked && biz.ownerId !== user.id) return new Response("Forbidden", { status: 403 });
  const safe = (biz.gstin ?? biz.name).replace(/[^\w-]/g, "_");
  await audit(biz.id, user.id, "export.downloaded", { kind, period }, { verification: "session" });
  if (kind === "registers.xlsx") {
    const { buf, label } = await registersXlsx(biz, period);
    return new Response(new Uint8Array(buf), { headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${safe}_registers_${label.replace(/\s/g, "_")}.xlsx"` } });
  }
  if (kind === "scrutiny.zip") {
    const { buf, label } = await scrutinyPack(biz, period);
    return new Response(new Uint8Array(buf), { headers: { "content-type": "application/zip",
      "content-disposition": `attachment; filename="${safe}_scrutiny_${label.replace(/\s/g, "_")}.zip"` } });
  }
  if (kind === "sales.csv" || kind === "purchases.csv") {
    const r = await registers(biz, period);
    return new Response(csv(kind === "sales.csv" ? r.sales : r.purchases), { headers: { "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${safe}_${kind.replace(".csv", "")}_${r.label.replace(/\s/g, "_")}.csv"` } });
  }
  return new Response("Not found", { status: 404 });
}
