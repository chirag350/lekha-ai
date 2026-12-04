import { stage } from "@/lib/progress";
import { and, eq, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { runAgent } from "@/agents/run";
import { checkGstin, normalizeGstin } from "@/gst/gstin";
import { toPaise } from "@/gst/money";
import { saleInvoicePdf } from "@/lib/pdf";
import { putFile } from "@/lib/storage";
import type { Ctx } from "../ctx";
import { dmy } from "../i18n";
import { askNext, recheck, type Bill } from "./bills";

const todayIst = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const fyOf = (d: string) => { const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)); const s = m >= 4 ? y : y - 1; return `${s}-${String(s + 1).slice(2)}`; };

/** The owner described a sale in words (typed or spoken). Build a bill from it, asking for anything not said. */
export async function saleFromText(ctx: Ctx, text: string, source: "text" | "voice", flush: () => Promise<void>) {
  const biz = ctx.business!;
  ctx.sayKey("sale_reading");
  await flush();
  stage("making");
  const out = await runAgent("intake", {
    source: "sale_from_text", owner_said: text, today: todayIst(),
    business: { name: biz.name, gstin: biz.gstin, state_code: biz.stateCode },
  }, { businessId: biz.id, userId: ctx.user.id });

  const date = todayIst();
  const [{ n }] = (await db.select({ n: sql<number>`count(*)::int` }).from(t.bills)
    .where(and(eq(t.bills.businessId, biz.id), eq(t.bills.kind, "sale"), sql`${t.bills.source} in ('text','voice')`)));
  const invoiceNo = `LK/${fyOf(date)}/${String(n + 1).padStart(4, "0")}`;
  const rate = out.items.find((i) => i.rate_pct != null)?.rate_pct ?? null;
  const suggested = rate ?? out.suggested_rate_pct ?? null;
  const stated = out.total ?? out.taxable;
  const buyerGstin = normalizeGstin(out.buyer.gstin);
  const items = (out.items.length ? out.items : [{ description: text.slice(0, 80), hsn: null, qty: null, unit: null, rate_pct: null, taxable: null }])
    .map((i) => ({ description: i.description, hsn: i.hsn ?? out.suggested_hsn ?? null, qty: i.qty, unit: i.unit, ratePct: i.rate_pct ?? suggested, taxablePaise: toPaise(i.taxable) }));
  const [b] = await db.insert(t.bills).values({
    businessId: biz.id, kind: "sale", status: "needs_info", source, invoiceNo, invoiceDate: date,
    partyName: out.buyer.name, partyGstin: buyerGstin,
    placeOfSupply: buyerGstin ? buyerGstin.slice(0, 2) : biz.stateCode,
    items,
    extraction: { ...out, ownerSaid: text, statedAmount: toPaise(stated), suggestedRate: rate == null ? suggested : null,
      needsRate: suggested == null, needsTaxAnswer: stated != null } as unknown as Record<string, unknown>,
  }).returning();
  if (stated != null && !out.unsure.includes("amount_includes_tax") && out.taxable != null && out.total != null) {
    // Owner gave both value and total: use them as said.
    await db.update(t.bills).set({ taxablePaise: toPaise(out.taxable), totalPaise: toPaise(out.total),
      cgstPaise: toPaise(out.cgst), sgstPaise: toPaise(out.sgst), igstPaise: toPaise(out.igst),
      extraction: { ...(b.extraction as object), needsTaxAnswer: false } }).where(eq(t.bills.id, b.id));
  }
  await recheck(ctx, b.id);
  await askNext(ctx, b.id);
}

/** Works out tax from the amount the owner said, once we know the rate and whether GST is included. */
export async function applySaleTax(ctx: Ctx, b: Bill, includesTax: boolean) {
  const ext = (b.extraction ?? {}) as { statedAmount?: number };
  const rate = b.items[0]?.ratePct ?? 0;
  const amount = ext.statedAmount ?? 0;
  const taxable = includesTax ? Math.round(amount / (1 + rate / 100)) : amount;
  const tax = Math.round((taxable * rate) / 100);
  const intra = !b.partyGstin || b.partyGstin.slice(0, 2) === ctx.business!.stateCode || !ctx.business!.stateCode;
  const cgst = intra ? Math.floor(tax / 2) : 0, sgst = intra ? tax - cgst : 0, igst = intra ? 0 : tax;
  const items = b.items.length === 1 ? [{ ...b.items[0], taxablePaise: taxable }] : b.items;
  await db.update(t.bills).set({ taxablePaise: taxable, cgstPaise: cgst, sgstPaise: sgst, igstPaise: igst, totalPaise: taxable + tax, items,
    extraction: { ...(b.extraction ?? {}), needsTaxAnswer: false } }).where(eq(t.bills.id, b.id));
  await recheck(ctx, b.id);
}

export async function sendSalePdf(ctx: Ctx, b: Bill) {
  const biz = ctx.business!;
  const g = checkGstin(biz.gstin);
  const pdf = await saleInvoicePdf({
    seller: { name: biz.name, gstin: biz.gstin, address: biz.address, stateCode: g.ok ? g.stateCode : biz.stateCode },
    buyer: { name: b.partyName, gstin: b.partyGstin }, invoiceNo: b.invoiceNo ?? "", invoiceDate: dmy(b.invoiceDate), placeOfSupply: b.placeOfSupply,
    items: b.items, taxable: b.taxablePaise, cgst: b.cgstPaise, sgst: b.sgstPaise, igst: b.igstPaise, total: b.totalPaise,
  });
  const key = `bills/${biz.id}/${b.id}.pdf`;
  await putFile(key, pdf, "application/pdf");
  await db.update(t.bills).set({ filePath: key, fileMime: "application/pdf" }).where(eq(t.bills.id, b.id));
  ctx.push({ type: "document", filePath: key, filename: `${(b.invoiceNo ?? "bill").replace(/\//g, "-")}.pdf`, mime: "application/pdf",
    caption: ctx.t("sale_pdf", { buyer: b.partyName ?? "" }) });
}
