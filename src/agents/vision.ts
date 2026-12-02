import { z } from "zod";
import { generate, llmProvider } from "./llm";
import { extractJson } from "./lyzr";
import { log } from "./run";

const party = z.object({ name: z.string().nullable(), gstin: z.string().nullable(), address: z.string().nullable() });

export const visionSchema = z.object({
  doc_type: z.enum(["tax_invoice", "bill_of_supply", "credit_note", "debit_note", "delivery_challan", "estimate", "gst_notice", "gst_certificate", "not_a_bill"]),
  readable: z.boolean(),
  seller: party,
  buyer: party,
  invoice_no: z.string().nullable(),
  invoice_date: z.string().nullable(),
  place_of_supply: z.string().nullable(),
  items: z.array(z.object({
    description: z.string(), hsn: z.string().nullable(), qty: z.number().nullable(), unit: z.string().nullable(),
    rate_pct: z.number().nullable(), taxable: z.number().nullable(),
  })),
  taxable: z.number().nullable(), cgst: z.number().nullable(), sgst: z.number().nullable(), igst: z.number().nullable(),
  cess: z.number().nullable(), total: z.number().nullable(),
  low_confidence: z.array(z.string()),
  notice_text: z.string().nullable(),
  /** Delivery challan printed as sent for job work. */
  job_work: z.boolean().nullable(),
  /** GST notice details, copied as printed. */
  notice: z.object({
    type: z.enum(["DRC-01B", "DRC-01C", "ASMT-10", "other"]).nullable(),
    ref_no: z.string().nullable(),
    issued_on: z.string().nullable(),
    period: z.string().nullable(),
    amount: z.number().nullable(),
  }).nullable(),
  certificate: z.object({ legal_name: z.string().nullable(), trade_name: z.string().nullable(), gstin: z.string().nullable() }).nullable(),
});
export type Vision = z.infer<typeof visionSchema>;

const SYSTEM = `You are an OCR engine for Indian business documents. Read the attached image or PDF and copy what is printed.
- Copy values exactly as printed. Do NOT calculate, complete or correct anything. If a value is missing, cut off, blurry or you are not sure, return null and add its field name to low_confidence.
- All or nothing: if even ONE character of a value is covered, smudged, faded, stained or hidden, the whole value is null and goes in low_confidence. Never rebuild it from the visible part or from a pattern (e.g. other invoice numbers, the date, a series like INV-0012). A wrong invoice number is far worse than asking the owner.
- Tax lines that are simply not on the bill are 0, not null, and are NOT low_confidence: an IGST-only (inter-state) bill has cgst 0 and sgst 0; a CGST+SGST bill has igst 0. Use null only for a tax line that is printed but unreadable.
- Amounts in rupees as plain numbers. Dates as YYYY-MM-DD (Indian bills print DD/MM/YYYY). GSTIN = 15 characters.
- seller = the business that issued the bill; buyer = "Bill to"/"Billed to"/"M/s" party.
- cgst/sgst/igst/cess are the TOTAL tax amounts on the bill.
- If it is a notice/letter from the GST department (e.g. ASMT-10, DRC-01, REG-03, a show cause notice), set doc_type gst_notice and put the full notice text (up to 4000 characters) in notice_text.
- For a GST notice also fill "notice": type (DRC-01B, DRC-01C, ASMT-10 or other), ref_no, issued_on (YYYY-MM-DD), period (the tax period it is about, YYYY-MM; first month if it covers several) and amount (the total difference or tax amount the notice states, in rupees). null for anything not printed.
- A delivery challan: set job_work true only if it says the goods are sent for job work.
- If it is a GST registration certificate (REG-06), set doc_type gst_certificate and fill certificate.
- readable=false if the photo is too blurry or dark to read the key fields.`;

export async function readDocument(file: { bytes: Buffer; mime: string }, ctx: { businessId?: string | null }): Promise<Vision> {
  const started = Date.now();
  try {
    const text = await generate({
      system: SYSTEM,
      parts: [{ inlineData: { mimeType: file.mime, data: file.bytes.toString("base64") } }, { text: "Read this document." }],
      jsonSchema: z.toJSONSchema(visionSchema),
      temperature: 0,
      task: "vision",
    });
    const out = visionSchema.parse(extractJson(text));
    await log("intake.read", llmProvider(), true, started, { ...ctx, summary: out.doc_type });
    return out;
  } catch (e) {
    await log("intake.read", llmProvider(), false, started, { ...ctx, summary: String(e).slice(0, 200) });
    throw e;
  }
}

/** Fields the second reader checks. Names match the "unsure" names used when saving a bill. */
export const CHECKED_FIELDS = ["invoice_no", "invoice_date", "seller.gstin", "buyer.gstin", "taxable", "cgst", "sgst", "igst", "total"] as const;
const crossSchema = z.object({ mismatched: z.array(z.enum(CHECKED_FIELDS)) });

/**
 * Second, independent Gemini pass: looks at the same document and says which extracted fields do NOT match
 * what is printed (or can't be seen). It never supplies new values; mismatched fields are asked, not guessed.
 */
export async function crossCheck(file: { bytes: Buffer; mime: string }, v: Vision, ctx: { businessId?: string | null }): Promise<string[]> {
  const started = Date.now();
  const fields = {
    invoice_no: v.invoice_no, invoice_date: v.invoice_date, "seller.gstin": v.seller.gstin, "buyer.gstin": v.buyer.gstin,
    taxable: v.taxable, cgst: v.cgst, sgst: v.sgst, igst: v.igst, total: v.total,
  };
  try {
    const text = await generate({
      system: `You are checking another reader's work on an Indian GST document. Compare each field below with what is printed.
List a field in "mismatched" if the printed value is different, or if you cannot clearly see it while a value was given — including when any part of it is smudged, covered or faded (a value rebuilt from a partly hidden print is a mismatch). null means the reader found nothing; only list it if the value is clearly printed. A tax line given as 0 that is not printed on the bill (e.g. cgst/sgst on an IGST-only bill) is correct, not a mismatch.
Dates are YYYY-MM-DD (bills print DD/MM/YYYY). Amounts are rupees. Do not do any arithmetic; compare printed values only. Reply ONLY with JSON.`,
      parts: [{ inlineData: { mimeType: file.mime, data: file.bytes.toString("base64") } }, { text: JSON.stringify(fields) }],
      jsonSchema: z.toJSONSchema(crossSchema),
      temperature: 0,
      task: "vision",
    });
    const out = crossSchema.parse(extractJson(text));
    await log("intake.verify", llmProvider(), true, started, { ...ctx, summary: out.mismatched.join(",") || "all match" });
    return out.mismatched;
  } catch (e) {
    await log("intake.verify", llmProvider(), false, started, { ...ctx, summary: String(e).slice(0, 200) });
    return [];
  }
}
