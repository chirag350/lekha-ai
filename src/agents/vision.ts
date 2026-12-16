import { z } from "zod";
import { env } from "@/lib/env";
import { generate, llmProvider } from "./llm";
import { extractJson, lyzrChat, lyzrDeleteAsset, lyzrUpload } from "./lyzr";
import { log } from "./run";
import { confirmAmountSchema, confirmFieldSchema, crossSchema, gstinRecheckSchema, READER_SYSTEM, VERIFIER_SYSTEM, visionSchema, type Vision } from "./reader-defs";

export { CHECKED_FIELDS, visionSchema, type Vision } from "./reader-defs";

type File = { bytes: Buffer; mime: string };

/**
 * One Lyzr upload per document, shared by the Reader and the Verifier (same Buffer), deleted ~30 s after its last use,
 * off the critical path. If the process stops first, the scheduler's sweep (lyzrSweepUploads) deletes it.
 */
const uploads = new WeakMap<Buffer, { id: Promise<string>; timer?: ReturnType<typeof setTimeout> }>();
function assetFor(file: File): Promise<string> {
  let u = uploads.get(file.bytes);
  if (!u) {
    const id = lyzrUpload(file);
    id.catch(() => uploads.delete(file.bytes));
    uploads.set(file.bytes, (u = { id }));
  }
  if (u.timer) clearTimeout(u.timer);
  const entry = u;
  entry.timer = setTimeout(() => {
    uploads.delete(file.bytes);
    entry.id.then((assetId) => lyzrDeleteAsset(assetId), () => {});
  }, 30_000);
  entry.timer.unref?.();
  return entry.id;
}

/**
 * Photos go to a Lyzr agent (Reader / Verifier) with the file attached. PDFs, an unconfigured agent or any Lyzr
 * failure go to the LLM directly (llm.ts): Lyzr hands PDFs to the model as text only, so a scanned PDF reads as blank.
 */
async function ask<T>(opts: {
  agent: "intake.read" | "intake.verify"; agentId: string | undefined; system: string; message: string;
  file: File; schema: z.ZodType<T>; ctx: { businessId?: string | null }; summary: (out: T) => string;
}): Promise<T> {
  if (env.LYZR_API_KEY && opts.agentId && opts.file.mime.startsWith("image/")) {
    const started = Date.now();
    try {
      const assetId = await assetFor(opts.file);
      const text = await lyzrChat({ agentId: opts.agentId, userId: "system", sessionId: `${opts.agentId}-${crypto.randomUUID()}`, message: opts.message, assets: [assetId] });
      const out = opts.schema.parse(extractJson(text));
      void log(opts.agent, "lyzr", true, started, { ...opts.ctx, summary: opts.summary(out) });
      return out;
    } catch (e) {
      void log(opts.agent, "lyzr", false, started, { ...opts.ctx, summary: String(e).slice(0, 200) });
    }
  }
  const started = Date.now();
  try {
    const text = await generate({
      system: opts.system,
      parts: [{ inlineData: { mimeType: opts.file.mime, data: opts.file.bytes.toString("base64") } }, { text: opts.message }],
      jsonSchema: z.toJSONSchema(opts.schema), temperature: 0, task: "vision",
    });
    const out = opts.schema.parse(extractJson(text));
    void log(opts.agent, llmProvider(), true, started, { ...opts.ctx, summary: opts.summary(out) });
    return out;
  } catch (e) {
    void log(opts.agent, llmProvider(), false, started, { ...opts.ctx, summary: String(e).slice(0, 200) });
    throw e;
  }
}

export async function readDocument(file: File, ctx: { businessId?: string | null }): Promise<Vision> {
  return ask({ agent: "intake.read", agentId: env.LYZR_AGENT_READER, system: READER_SYSTEM, message: "Read this document.",
    file, schema: visionSchema, ctx, summary: (o) => o.doc_type });
}

/**
 * Second, independent pass: looks at the same document and says which extracted fields do NOT match
 * what is printed (or can't be seen). It never supplies new values; mismatched fields are asked, not guessed.
 */
export async function crossCheck(file: File, v: Vision, ctx: { businessId?: string | null }): Promise<string[]> {
  const fields = {
    invoice_no: v.invoice_no, invoice_date: v.invoice_date, "seller.gstin": v.seller.gstin, "buyer.gstin": v.buyer.gstin,
    taxable: v.taxable, cgst: v.cgst, sgst: v.sgst, igst: v.igst, total: v.total,
  };
  try {
    const out = await ask({ agent: "intake.verify", agentId: env.LYZR_AGENT_VERIFIER, system: VERIFIER_SYSTEM, message: JSON.stringify(fields),
      file, schema: crossSchema, ctx, summary: (o) => o.mismatched.join(",") || "all match" });
    return out.mismatched;
  } catch {
    return [];
  }
}

/** Focused single-field re-read when an extracted GSTIN fails 15-character structure or check-digit validation. */
export async function recheckGstin(
  file: File,
  field: "seller.gstin" | "buyer.gstin",
  previous: string,
  ctx: { businessId?: string | null },
  shapeOk = false,
): Promise<string | null> {
  // Never reveal an expected check character: sample/mock bills and vendor typos must preserve the printed ink, not fabricate a checksum match.
  const prompt = shapeOk
    ? `Inspect ONLY ${field} on this Indian GST document. Read the exact 15 characters visibly printed (2-digit state + 5 PAN letters + 4 digits + 1 letter + entity + Z + check character). Check closely for confusable ink/thermal characters (0 vs O/D/Q, 1 vs I/L, 5 vs S, 8 vs B, E vs F, 2 vs Z) and return ONLY what is actually printed — never alter a clearly printed character to satisfy a checksum. Return JSON {"gstin": "<exact 15-char GSTIN>"} or {"gstin": null} if unclear.`
    : `Inspect ONLY ${field} on this Indian GST document. Previous read "${previous}" (${previous.length} chars) failed 15-character GSTIN format validation (2-digit state + 5 PAN letters + 4 digits + 1 letter + entity + Z + check character). Check carefully for doubled letters (AA, BB, SS, 00), 0 vs O / E vs F, or missed characters, returning only characters visibly printed. Return JSON {"gstin": "<exact 15-char GSTIN>"} or {"gstin": null} if unclear.`;
  try {
    const schema = z.toJSONSchema(gstinRecheckSchema);
    const text = await generate({
      system: "You read ONE 15-character Indian GSTIN from an image/PDF at full detail. Copy printed ink verbatim; never invent or alter characters to satisfy a checksum.",
      parts: [{ inlineData: { mimeType: file.mime, data: file.bytes.toString("base64") } }, { text: prompt }],
      jsonSchema: schema,
      temperature: 0,
      task: "vision",
      maxTokens: 256,
    });
    const out = gstinRecheckSchema.parse(extractJson(text));
    return out.gstin;
  } catch {
    void ctx;
    return null;
  }
}

/**
 * High-detail tie-breaker when Verifier disagrees with Reader on a non-null string field (e.g. tiny thermal Bill No.).
 * Never guesses smudged/covered characters: returns clearly_printed: false whenever any character is obscured.
 */
export async function confirmPrintedField(
  file: File,
  field: "invoice_no" | "invoice_date" | "seller.gstin" | "buyer.gstin",
  value: string,
  ctx: { businessId?: string | null },
): Promise<{ clearly_printed: boolean; exact_value: string | null }> {
  const started = Date.now();
  const prompt = `Inspect ONLY "${field}" on this Indian document. First reader read "${value}". Is the printed value clearly and completely legible (with ZERO smudged, stained, covered, faded, or cut-off characters)? For POS receipts printing "-SAC :..." after a Bill No. (e.g. "HFU006633-24-SAC :996331"), the invoice number without "-SAC :..." is exact. Reply ONLY with JSON {"clearly_printed": boolean, "exact_value": string|null}.`;
  try {
    const text = await generate({
      system: "You verify ONE printed field at full detail. If ANY character is faded, smudged, covered, or unreadable, you MUST return clearly_printed: false and exact_value: null.",
      parts: [{ inlineData: { mimeType: file.mime, data: file.bytes.toString("base64") } }, { text: prompt }],
      jsonSchema: z.toJSONSchema(confirmFieldSchema),
      temperature: 0,
      task: "vision",
      maxTokens: 256,
    });
    const out = confirmFieldSchema.parse(extractJson(text));
    void log("intake.verify", llmProvider(), true, started, { ...ctx, summary: `tie-break ${field}: ${out.clearly_printed ? "confirmed" : "unsure"}` });
    return out;
  } catch {
    return { clearly_printed: false, exact_value: null };
  }
}

/** High-detail numeric tie-breaker for flagged taxable/total amounts; cross-checks Rupees-in-Words when printed. */
export async function confirmPrintedAmount(
  file: File,
  field: "taxable" | "total",
  value: number,
  ctx: { businessId?: string | null },
): Promise<{ clearly_printed: boolean; exact_amount: number | null }> {
  const started = Date.now();
  const meaning = field === "total"
    ? `final payable "Grand Total" / "Total Amount After Tax" (including any disbursements, freight, GST, or post-discount net amount; verify against any "Amount in Words" / "Rupees in Words" line)`
    : `printed pre-tax "Taxable Value" / "Total Before GST" (post-discount net before GST, or net Total when all GST lines are 0)`;
  const prompt = `Inspect ONLY "${field}" (${meaning}) on this Indian invoice. First reader read ${value}. Is that printed amount completely legible without guessing? Reply ONLY with JSON {"clearly_printed": boolean, "exact_amount": number|null}.`;
  try {
    const text = await generate({
      system: "You verify ONE printed rupee amount at full detail, matching printed totals and any Rupees-in-Words line. Never guess blurry or obscured digits.",
      parts: [{ inlineData: { mimeType: file.mime, data: file.bytes.toString("base64") } }, { text: prompt }],
      jsonSchema: z.toJSONSchema(confirmAmountSchema),
      temperature: 0,
      task: "vision",
      maxTokens: 256,
    });
    const out = confirmAmountSchema.parse(extractJson(text));
    void log("intake.verify", llmProvider(), true, started, { ...ctx, summary: `tie-break ${field}: ${out.clearly_printed ? "confirmed" : "unsure"}` });
    return out;
  } catch {
    return { clearly_printed: false, exact_amount: null };
  }
}
