import { stage } from "@/lib/progress";
import { and, eq, ne, inArray } from "drizzle-orm";
import { db, t } from "@/db";
import type { BillItem, BillIssue, DocType } from "@/db/schema";
import { readDocument, crossCheck, recheckGstin, confirmPrintedField, confirmPrintedAmount, type Vision } from "@/agents/vision";
import { checkBill, missingFields, type BillFacts } from "@/gst/billcheck";
import { checkGstin, gstinCheckChar, normalizeGstin } from "@/gst/gstin";
import { toPaise } from "@/gst/money";
import { periodOf } from "@/gst/period";
import { putFile } from "@/lib/storage";
import { audit, type Ctx } from "../ctx";
import { money, dmy, type BotKey } from "../i18n";
import { runCreditGuard } from "./credit";
import { classifyBlocked, blockedCredit } from "@/gst/blocked";
import { embedBill } from "@/lib/billsearch";
import { ewayCheck } from "./eway";
import { explainNotice } from "./ask";
import { triageNotice, TRIAGED } from "./notices";
import { salesChange, noteGstr1a } from "./returns";
import { setBusinessGstin, finishOwner } from "./onboarding";
import { sendSalePdf } from "./sale";

export type Bill = typeof t.bills.$inferSelect;

/**
 * After the first read: a second Gemini/Lyzr pass checks the key fields against the document.
 * Fields the second pass disagrees with are asked, never guessed; deterministic saveExtraction + checkBill
 * handle all normalization and validation. Shared by bill intake and the evaluation suite.
 */
export async function cleanRead(file: { bytes: Buffer; mime: string }, vision: Vision, biz: { id: string; name: string; gstin: string | null; stateCode: string | null }, _userId: string | null = null) {
  void _userId;
  const ctx = { businessId: biz.id };
  const repaired: Vision = { ...vision, seller: { ...vision.seller }, buyer: { ...vision.buyer } };
  const extraUnsure = new Set<string>(vision.low_confidence);

  const gstinRechecks = (["seller", "buyer"] as const).map(async (role) => {
    const raw = repaired[role].gstin;
    if (!raw || extraUnsure.has(`${role}.gstin`)) return null;
    const norm = normalizeGstin(raw);
    const shapeOk = checkGstin(norm).ok;
    const expectedChar = norm && norm.length === 15 ? gstinCheckChar(norm.slice(0, 14)) : null;
    const checksumOk = !!expectedChar && expectedChar === norm![14];
    if (shapeOk && checksumOk) return null;

    const fixed = await recheckGstin(file, `${role}.gstin`, raw, ctx, shapeOk);
    const fixedNorm = normalizeGstin(fixed);
    const fixedShapeOk = checkGstin(fixedNorm).ok;
    const fixedChecksumOk = !!fixedNorm && fixedNorm.length === 15 && gstinCheckChar(fixedNorm.slice(0, 14)) === fixedNorm[14];

    if (!shapeOk) {
      if (fixedShapeOk && fixedNorm) { repaired[role].gstin = fixedNorm; return `${role}.gstin`; }
      repaired[role].gstin = null;
      extraUnsure.add(`${role}.gstin`);
      return null;
    }
    if (fixedShapeOk && fixedChecksumOk && fixedNorm && fixedNorm !== norm) {
      repaired[role].gstin = fixedNorm;
      return `${role}.gstin`;
    }
    return null;
  });

  // Run GSTIN repairs concurrently with the independent Verifier pass to keep total read latency under 15s.
  const [repairedFields, rawMismatched] = await Promise.all([
    Promise.all(gstinRechecks),
    crossCheck(file, repaired, ctx),
  ]);
  const repairedSet = new Set(repairedFields.filter((x): x is string => !!x));
  let mismatched = rawMismatched.filter((f) => !repairedSet.has(f));
  const taxSum = (repaired.cgst ?? 0) + (repaired.sgst ?? 0) + (repaired.igst ?? 0) + (repaired.cess ?? 0);
  const mathMismatch = taxSum > 0 && repaired.taxable != null && repaired.total != null
    && Math.abs((repaired.taxable + taxSum) - repaired.total) > 2;

  const confirmStr = mismatched.filter(
    (f): f is "invoice_no" | "invoice_date" | "seller.gstin" | "buyer.gstin" =>
      (f === "invoice_no" || f === "invoice_date" || f === "seller.gstin" || f === "buyer.gstin") && !extraUnsure.has(f),
  );
  const numSet = new Set<"taxable" | "total">(
    mismatched.filter((f): f is "taxable" | "total" => (f === "taxable" || f === "total") && !extraUnsure.has(f)),
  );
  if (mathMismatch) {
    if (!extraUnsure.has("taxable") && repaired.taxable != null) numSet.add("taxable");
    if (!extraUnsure.has("total") && repaired.total != null) numSet.add("total");
  }
  const confirmNum = [...numSet];
  if (confirmStr.length || confirmNum.length) {
    const resolvedStr = confirmStr.map(async (field) => {
      const cur = field === "seller.gstin" ? repaired.seller.gstin : field === "buyer.gstin" ? repaired.buyer.gstin : repaired[field];
      if (!cur) return { field, ok: false, val: null as string | number | null };
      const res = await confirmPrintedField(file, field, cur, ctx);
      if (!res.clearly_printed || !res.exact_value) return { field, ok: false, val: null as string | number | null };
      if (field.endsWith(".gstin")) {
        const g = normalizeGstin(res.exact_value);
        return checkGstin(g).ok ? { field, ok: true, val: g } : { field, ok: false, val: null };
      }
      return { field, ok: true, val: res.exact_value.trim() };
    });
    const resolvedNum = confirmNum.map(async (field) => {
      const cur = repaired[field];
      if (cur === null || cur === undefined) return { field, ok: false, val: null as string | number | null };
      const res = await confirmPrintedAmount(file, field, cur, ctx);
      return res.clearly_printed && typeof res.exact_amount === "number" && res.exact_amount >= 0
        ? { field, ok: true, val: res.exact_amount }
        : { field, ok: false, val: null };
    });
    const resolved = await Promise.all([...resolvedStr, ...resolvedNum]);
    const cleared = new Set<string>();
    for (const r of resolved) {
      if (!r.ok || r.val === null) continue;
      if (r.field === "seller.gstin") repaired.seller.gstin = String(r.val);
      else if (r.field === "buyer.gstin") repaired.buyer.gstin = String(r.val);
      else if (r.field === "taxable" || r.field === "total") repaired[r.field] = Number(r.val);
      else repaired[r.field] = String(r.val);
      cleared.add(r.field);
    }
    if (cleared.size) mismatched = mismatched.filter((f) => !cleared.has(f));
  }

  const unsure = [...extraUnsure, ...mismatched];
  const clean = { ...repaired, low_confidence: [...new Set(unsure)] } as Vision;
  return { clean, mismatched };
}

/** What kind of document this is, from what the reader saw and which side of the books it is on. */
export function docTypeOf(readAs: string | null | undefined, kind: "purchase" | "sale" | null): DocType | null {
  if (readAs === "delivery_challan") return "DELIVERY_CHALLAN";
  if (readAs === "credit_note") return "CREDIT_NOTE";
  if (readAs === "debit_note") return "DEBIT_NOTE";
  return kind === "sale" ? "SALE" : kind === "purchase" ? "PURCHASE" : null;
}
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const extOf = (mime: string) => (mime.includes("pdf") ? "pdf" : mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg");

/** A photo or PDF arrived. Store it, read it, and continue the conversation. */
export async function handleFile(ctx: Ctx, file: { bytes: Buffer; mime: string }, flush: () => Promise<void>) {
  const biz = ctx.business!;
  const id = crypto.randomUUID();
  const key = `bills/${biz.id}/${id}.${extOf(file.mime)}`;
  await putFile(key, file.bytes, file.mime);

  const purpose = ctx.state.step === "notice_wait" ? "notice" : ctx.state.step === "biz_gstin" ? "certificate" : "bill";
  if (purpose === "bill") {
    await db.insert(t.bills).values({ id, businessId: biz.id, status: "reading", source: file.mime.includes("pdf") ? "pdf" : "photo", filePath: key, fileMime: file.mime });
    ctx.sayKey("reading");
    await flush();
  }

  let vision: Vision;
  stage("reading");
  try { vision = await readDocument(file, { businessId: biz.id }); }
  catch (e) {
    console.error("read", e);
    if (purpose === "bill") await db.update(t.bills).set({ status: "failed" }).where(eq(t.bills.id, id));
    ctx.sayKey("read_fail");
    return;
  }

  if (vision.doc_type === "gst_certificate" || purpose === "certificate") {
    const g = vision.certificate?.gstin ?? vision.seller.gstin;
    if (purpose === "bill") await db.update(t.bills).set({ status: "not_a_bill" }).where(eq(t.bills.id, id));
    if (g && (await setBusinessGstin(ctx, g)) && ctx.state.step === "biz_gstin") await finishOwner(ctx);
    else if (!g) ctx.sayKey("read_fail");
    return;
  }
  if (vision.doc_type === "gst_notice" || purpose === "notice") {
    if (purpose === "bill") await db.update(t.bills).set({ status: "not_a_bill" }).where(eq(t.bills.id, id));
    await ctx.clearState();
    // DRC-01B / DRC-01C / ASMT-10 go to the Notice Triage agent; any other notice is explained from the rule library.
    if (vision.notice?.type && TRIAGED.includes(vision.notice.type)) await triageNotice(ctx, vision, key);
    else await explainNotice(ctx, vision.notice_text ?? "", key);
    return;
  }
  if (!vision.readable) { await db.update(t.bills).set({ status: "failed" }).where(eq(t.bills.id, id)); ctx.sayKey("read_fail"); return; }
  if (vision.doc_type === "not_a_bill" || vision.doc_type === "estimate") {
    await db.update(t.bills).set({ status: "not_a_bill", extraction: vision as unknown as Record<string, unknown> }).where(eq(t.bills.id, id));
    ctx.sayKey("not_a_bill");
    return;
  }

  stage("checking");
  const { clean, mismatched } = await cleanRead(file, vision, biz, ctx.user.id);
  await saveExtraction(ctx, id, { ...clean, verifyMismatch: mismatched }, { suggestedRate: null });
  await askNext(ctx, id);
}

type Extracted = Pick<Vision, "seller" | "buyer" | "invoice_no" | "invoice_date" | "place_of_supply" | "items" | "taxable" | "cgst" | "sgst" | "igst" | "cess" | "total" | "low_confidence">
  & { doc_type?: string; job_work?: boolean | null; verifyMismatch?: string[] };

/** Turns extracted data into a bill row. Decides purchase vs sale only from GSTINs; never guesses. */
export async function saveExtraction(ctx: Ctx, billId: string, x: Extracted, opts: { suggestedRate: number | null; kind?: "sale" | "purchase" }) {
  const biz = ctx.business!;
  const seller = normalizeGstin(x.seller.gstin), buyer = normalizeGstin(x.buyer.gstin);
  let kind: "purchase" | "sale" | null = opts.kind ?? null;
  if (!kind && biz.gstin) kind = buyer === biz.gstin ? "purchase" : seller === biz.gstin ? "sale" : null;
  const party = kind === "sale" ? x.buyer : x.seller;
  const unsure = new Set(x.low_confidence ?? []);
  const keepIfSure = <T,>(v: T | null | undefined, ...names: string[]) => (names.some((n) => unsure.has(n)) ? null : v ?? null);

  const items: BillItem[] = (x.items ?? []).map((i) => ({
    description: i.description, hsn: i.hsn, qty: i.qty, unit: i.unit, ratePct: i.rate_pct ?? opts.suggestedRate, taxablePaise: toPaise(i.taxable),
  }));
  const date = keepIfSure(x.invoice_date, "invoice_date");
  const pos = x.place_of_supply && /^\d{2}$/.test(x.place_of_supply) ? x.place_of_supply : null;
  await db.update(t.bills).set({
    kind,
    docType: docTypeOf(x.doc_type, kind),
    partyName: party.name ?? null,
    partyGstin: keepIfSure(normalizeGstin(party.gstin), kind === "sale" ? "buyer.gstin" : "seller.gstin", "gstin"),
    invoiceNo: keepIfSure(x.invoice_no, "invoice_no"),
    invoiceDate: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    placeOfSupply: pos,
    items,
    taxablePaise: toPaise(x.taxable), cgstPaise: toPaise(x.cgst), sgstPaise: toPaise(x.sgst), igstPaise: toPaise(x.igst),
    cessPaise: toPaise(x.cess), totalPaise: keepIfSure(toPaise(x.total), "total") ?? 0,
    extraction: { ...x, buyerGstinOnBill: buyer, sellerGstinOnBill: seller, suggestedRate: opts.suggestedRate } as unknown as Record<string, unknown>,
  }).where(eq(t.bills.id, billId));
  await recheck(ctx, billId);
}

export async function recheck(ctx: Ctx, billId: string) {
  const b = (await db.query.bills.findFirst({ where: eq(t.bills.id, billId) }))!;
  const ext = (b.extraction ?? {}) as { buyerGstinOnBill?: string | null; doc_type?: string; verifyMismatch?: string[] };
  const facts: BillFacts = {
    kind: b.kind, businessGstin: ctx.business?.gstin ?? null, partyGstin: b.partyGstin, buyerGstinOnBill: ext.buyerGstinOnBill,
    invoiceNo: b.invoiceNo, invoiceDate: b.invoiceDate, placeOfSupply: b.placeOfSupply, items: b.items,
    taxablePaise: b.taxablePaise, cgstPaise: b.cgstPaise, sgstPaise: b.sgstPaise, igstPaise: b.igstPaise, cessPaise: b.cessPaise, totalPaise: b.totalPaise,
  };
  let duplicateOf: string | null = null;
  if (b.invoiceNo && b.partyGstin) {
    const dup = await db.query.bills.findFirst({ where: and(eq(t.bills.businessId, b.businessId), ne(t.bills.id, b.id),
      eq(t.bills.invoiceNo, b.invoiceNo), eq(t.bills.partyGstin, b.partyGstin), inArray(t.bills.status, ["confirmed", "needs_confirm"])) });
    duplicateOf = dup?.id ?? null;
  }
  const missing = missingFields(facts);
  const flags = (b.extraction ?? {}) as { needsRate?: boolean; needsTaxAnswer?: boolean };
  if (flags.needsRate) missing.push("rate");
  if (flags.needsTaxAnswer) missing.push("amount_includes_tax");
  // A sale typed by the owner has no total until the tax question is answered; don't ask for it twice.
  if (flags.needsTaxAnswer || flags.needsRate) { const i = missing.indexOf("total"); if (i >= 0) missing.splice(i, 1); }
  const issues = checkBill(facts, { today: today(), duplicateOf });
  const vm = ext.verifyMismatch ?? [];
  if (vm.length && b.status !== "confirmed") issues.push({ code: "second_read", severity: "warn", params: { fields: vm.join(", ") } });
  const status = b.status === "confirmed" ? "confirmed" : missing.length ? "needs_info" : "needs_confirm";
  const docType = docTypeOf(ext.doc_type, b.kind);
  // s.17(5) on purchase invoices/debit notes. A person's override (with reason) releases the whole bill.
  const taxable = docType === "PURCHASE" || docType === "DEBIT_NOTE";
  const hits = taxable ? classifyBlocked(b.items) : [];
  const blockedPaise = hits.length && !b.blockedOverrideReason
    ? blockedCredit({ items: b.items, taxPaise: b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise }, hits) : 0;
  // IMS applies to records the supplier reports against us (purchase side), not to delivery challans.
  const imsStatus = b.kind === "purchase" && docType !== "DELIVERY_CHALLAN" ? (b.imsStatus ?? "PENDING_ACTION") : null;
  await db.update(t.bills).set({ missing, issues, status, period: b.invoiceDate ? periodOf(b.invoiceDate) : null,
    docType, imsStatus, blockedFlags: hits, blockedCreditPaise: blockedPaise }).where(eq(t.bills.id, billId));
}

/** Asks for the next missing field, auto-saves clean routine bills with Edit/Undo, or shows confirmation card when flags need attention. */
export async function askNext(ctx: Ctx, billId: string) {
  const b = (await db.query.bills.findFirst({ where: eq(t.bills.id, billId) }))!;
  const field = b.missing[0];
  if (!field) {
    await ctx.setState({});
    const mismatch = ((b.extraction as { verifyMismatch?: string[] } | null)?.verifyMismatch) ?? [];
    const isCleanRoutine = b.status !== "confirmed"
      && b.issues.length === 0
      && b.blockedFlags.length === 0
      && mismatch.length === 0
      && b.docType !== "CREDIT_NOTE";
    if (isCleanRoutine) {
      await confirmBill(ctx, b);
      ctx.buttons(cardText(ctx, b), [
        { id: `bill_fix:${b.id}`, title: ctx.t("b_fix") },
        { id: `bill_not:${b.id}`, title: ctx.t("b_not_bill") },
      ]);
      return;
    }
    return sendCard(ctx, b);
  }
  await ctx.setState({ step: "bill_field", billId, field });
  if (field === "kind") return ctx.buttons(ctx.t("ask_kind"), [{ id: `kind:p:${b.id}`, title: ctx.t("b_bought") }, { id: `kind:s:${b.id}`, title: ctx.t("b_sold") }]);
  if (field === "amount_includes_tax") {
    const amt = (b.extraction as { statedAmount?: number }).statedAmount ?? 0;
    return ctx.buttons(ctx.t("ask_field_amount_includes_tax", { amount: money(amt, ctx.lang) }),
      [{ id: `tax:incl:${b.id}`, title: ctx.t("b_incl_tax") }, { id: `tax:plus:${b.id}`, title: ctx.t("b_plus_tax") }]);
  }
  const key = `ask_field_${field}` as BotKey;
  ctx.sayKey(b.kind === "sale" && field === "partyGstin" ? "ask_field_partyName" : key);
}

export function cardText(ctx: Ctx, b: Bill) {
  const tax = b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise;
  const unk = ctx.t("card_unknown");
  const lines = [
    ctx.t("card_title"), "",
    ctx.t(b.docType === "CREDIT_NOTE" ? "kind_credit_note" : b.docType === "DEBIT_NOTE" ? "kind_debit_note" : b.docType === "DELIVERY_CHALLAN" ? "kind_challan"
      : b.kind === "sale" ? "kind_sale" : "kind_purchase"),
    ctx.t(b.kind === "sale" ? "card_to" : "card_from", { name: b.partyName ?? unk }),
    ctx.t("card_gstin", { gstin: b.partyGstin ?? "—" }),
    ctx.t("card_no", { no: b.invoiceNo ?? unk, date: dmy(b.invoiceDate) }),
    ctx.t("card_amount", { taxable: money(b.taxablePaise, ctx.lang), tax: money(tax, ctx.lang), total: money(b.totalPaise, ctx.lang) }),
  ];
  const sr = (b.extraction as { suggestedRate?: number | null } | null)?.suggestedRate;
  if (sr != null) lines.push(ctx.t("card_rate_suggested", { rate: sr }));
  if (b.issues.length) lines.push("", ctx.t("card_problems"), ...b.issues.map((i) => `• ${issueText(ctx, i)}`));
  if (b.blockedFlags.length) lines.push("", blockedText(ctx, b));
  return lines.join("\n");
}

/** "⛔ ₹X of tax credit is blocked by law (CGST Act s.17(5)(b)(i)) …" */
export function blockedText(ctx: Ctx, b: Bill) {
  const cites = [...new Set(b.blockedFlags.map((h) => h.citation))].join("; ");
  if (b.blockedOverrideReason) return ctx.t("blocked_overridden", { cite: cites, reason: b.blockedOverrideReason });
  return ctx.t("blocked_line", { amount: money(b.blockedCreditPaise, ctx.lang), cite: cites,
    items: b.blockedFlags.map((h) => b.items[h.itemIndex]?.description ?? "").filter(Boolean).slice(0, 3).join(", ") });
}

export const issueText = (ctx: Ctx, i: BillIssue) =>
  ctx.t(`issue_${i.code}` as BotKey, Object.fromEntries(Object.entries(i.params ?? {}).map(([k, v]) =>
    [k, typeof v === "number" && k !== "rate" ? money(v, ctx.lang) : k === "deadline" ? dmy(String(v)) : v])));

export async function sendCard(ctx: Ctx, b: Bill) {
  const dup = b.issues.some((i) => i.code === "duplicate");
  ctx.push({
    type: "card",
    card: { kind: "bill", billId: b.id, billKind: b.kind, party: b.partyName, gstin: b.partyGstin, no: b.invoiceNo, date: b.invoiceDate,
      taxable: b.taxablePaise, tax: b.cgstPaise + b.sgstPaise + b.igstPaise + b.cessPaise, total: b.totalPaise, issues: b.issues, filePath: b.filePath,
      docType: b.docType, blockedPaise: b.blockedCreditPaise },
    text: cardText(ctx, b),
    buttons: dup
      ? [{ id: `bill_not:${b.id}`, title: ctx.t("b_not_bill") }, { id: `bill_fix:${b.id}`, title: ctx.t("b_fix") }]
      : [{ id: `bill_ok:${b.id}`, title: ctx.t("b_yes") }, { id: `bill_fix:${b.id}`, title: ctx.t("b_fix") }, { id: `bill_not:${b.id}`, title: ctx.t("b_not_bill") }],
  });
}

const FIXABLE = ["invoiceNo", "invoiceDate", "partyGstin", "partyName", "total", "kind"] as const;

export async function billButton(ctx: Ctx, action: string, args: string[]): Promise<boolean> {
  const biz = ctx.business;
  if (!biz) return false;
  const billId = args[args.length - 1];
  const b = await db.query.bills.findFirst({ where: and(eq(t.bills.id, billId), eq(t.bills.businessId, biz.id)) });
  if (!b) return action.startsWith("bill") || action === "kind" || action === "fix" || action === "tax";

  switch (action) {
    case "bill_ok": return confirmBill(ctx, b).then(() => true);
    case "bill_not":
      await db.update(t.bills).set({ status: "not_a_bill" }).where(eq(t.bills.id, b.id));
      await ctx.clearState(); ctx.sayKey("marked_not_bill"); return true;
    case "bill_fix":
      if (b.status === "confirmed" && b.kind === "sale" && !(await salesChange(ctx, b))) return true;
      ctx.push({ type: "list", text: ctx.t("fix_pick"), button: ctx.t("b_fix"), sections: [{ title: ctx.t("b_fix"),
        rows: FIXABLE.map((f) => ({ id: `fix:${f}:${b.id}`, title: ctx.t(`field_${f}` as BotKey) })) }] });
      return true;
    case "fix": {
      const field = args[0];
      if (field === "kind") { await db.update(t.bills).set({ kind: null }).where(eq(t.bills.id, b.id)); await recheck(ctx, b.id); return askNext(ctx, b.id).then(() => true); }
      await ctx.setState({ step: "bill_field", billId: b.id, field, fixing: true });
      ctx.sayKey("fix_prompt", { field: ctx.t(`field_${field}` as BotKey) });
      return true;
    }
    case "kind": {
      const kind = args[0] === "s" ? "sale" : "purchase";
      const ext = (b.extraction ?? {}) as { seller?: { name: string | null; gstin: string | null }; buyer?: { name: string | null; gstin: string | null } };
      const party = kind === "sale" ? ext.buyer : ext.seller;
      await db.update(t.bills).set({ kind, partyName: party?.name ?? b.partyName, partyGstin: normalizeGstin(party?.gstin) ?? b.partyGstin }).where(eq(t.bills.id, b.id));
      await recheck(ctx, b.id);
      return askNext(ctx, b.id).then(() => true);
    }
    case "tax": {
      const { applySaleTax } = await import("./sale");
      await applySaleTax(ctx, b, args[0] === "incl");
      return askNext(ctx, b.id).then(() => true);
    }
  }
  return false;
}

/** Text answer for a missing or corrected field. */
export async function answerField(ctx: Ctx, text: string) {
  const { billId, field } = ctx.state as { billId: string; field: string };
  const v = text.trim();
  const set: Partial<typeof t.bills.$inferInsert> = {};
  if (field === "invoiceNo") set.invoiceNo = v.slice(0, 40);
  else if (field === "partyName") set.partyName = v.slice(0, 120);
  else if (field === "partyGstin") {
    const g = checkGstin(v);
    if (!g.ok) { ctx.sayKey("gstin_bad", { reason: ctx.t(`gstin_reason_${g.reason}`) }); return; }
    set.partyGstin = g.gstin;
  } else if (field === "invoiceDate") {
    const m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/);
    if (!m) { ctx.sayKey("field_bad_date"); return; }
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    set.invoiceDate = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    if (Number.isNaN(Date.parse(set.invoiceDate))) { ctx.sayKey("field_bad_date"); return; }
  } else if (field === "rate") {
    const r = Number(v.replace(/%/g, "").trim());
    if (!Number.isFinite(r) || r < 0 || r > 40) { ctx.sayKey("field_bad_amount"); return; }
    const b = (await db.query.bills.findFirst({ where: eq(t.bills.id, billId) }))!;
    set.items = b.items.map((i) => ({ ...i, ratePct: r }));
    set.extraction = { ...(b.extraction ?? {}), needsRate: false, suggestedRate: null };
  } else if (field === "total") {
    const p = toPaise(v);
    if (!p) { ctx.sayKey("field_bad_amount"); return; }
    set.totalPaise = p;
  } else return askNext(ctx, billId); // answered with buttons: ask again rather than say nothing
  const before = await db.query.bills.findFirst({ where: eq(t.bills.id, billId) });
  await db.update(t.bills).set(set).where(eq(t.bills.id, billId));
  await audit(ctx.business!.id, ctx.user.id, "bill.field_set", { billId, field });
  if (before?.status === "confirmed" && before.kind === "sale" && before.period) await noteGstr1a(before.businessId, before.period, billId);
  await recheck(ctx, billId);
  await askNext(ctx, billId);
}

export async function confirmBill(ctx: Ctx, b: Bill) {
  if (b.status === "confirmed") { ctx.sayKey("saved"); return; }
  if (b.missing.length) return askNext(ctx, b.id);
  const partyId = await upsertParty(b);
  const [bill] = await db.update(t.bills).set({ status: "confirmed", confirmedAt: new Date(), partyId }).where(eq(t.bills.id, b.id)).returning();
  await audit(b.businessId, ctx.user.id, "bill.confirmed", { billId: b.id });
  await ctx.clearState();
  ctx.sayKey("saved");
  await embedBill(bill.id);
  if (bill.kind === "purchase" && bill.docType !== "DELIVERY_CHALLAN") await runCreditGuard(ctx, bill);
  else if (bill.kind === "sale") {
    if (bill.period && bill.docType !== "DELIVERY_CHALLAN") await salesChange(ctx, bill, { added: true });
    if ((bill.source === "text" || bill.source === "voice") && bill.docType === "SALE") await sendSalePdf(ctx, bill);
    if (bill.docType === "SALE" || bill.docType === "DELIVERY_CHALLAN") await ewayCheck(ctx, bill);
  }
}

/** Saves the supplier/buyer exactly as printed on the bill, if we don't know them yet. */
async function upsertParty(b: Bill): Promise<string | null> {
  if (!b.partyName && !b.partyGstin) return null;
  const g = checkGstin(b.partyGstin);
  if (b.partyGstin) {
    const existing = await db.query.parties.findFirst({ where: and(eq(t.parties.businessId, b.businessId), eq(t.parties.gstin, b.partyGstin)) });
    if (existing) return existing.id;
  }
  const ext = (b.extraction ?? {}) as { seller?: { address?: string | null }; buyer?: { address?: string | null } };
  const [p] = await db.insert(t.parties).values({
    businessId: b.businessId, gstin: b.partyGstin, name: b.partyName ?? b.partyGstin!, source: "bill",
    address: (b.kind === "sale" ? ext.buyer?.address : ext.seller?.address) ?? null,
    stateCode: g.ok ? g.stateCode : null,
  }).onConflictDoNothing().returning();
  return p?.id ?? null;
}
