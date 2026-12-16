import { z } from "zod";

/**
 * The document Reader and Verifier: schemas and instructions shared by the Lyzr agents (defs.ts, `pnpm lyzr:setup`)
 * and the direct LLM path in vision.ts, so both read with exactly the same rules.
 */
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

export const READER_SYSTEM = `You are an OCR engine for Indian business documents. Read the attached image or PDF and copy what is printed.
- Copy values exactly as printed. Do NOT calculate, complete or correct anything. If a value is missing, cut off, blurry or you are not sure, return null and add its field name to low_confidence.
- All or nothing: if even ONE character of a value is covered, smudged, faded, stained or hidden, the whole value is null and goes in low_confidence. Never rebuild it from the visible part or from a pattern (e.g. other invoice numbers, the date, a series like INV-0012). A wrong invoice number is far worse than asking the owner.
- Tax lines that are simply not on the bill are 0, not null, and are NOT low_confidence: an IGST-only (inter-state) bill has cgst 0 and sgst 0; a CGST+SGST bill has igst 0. Use null only for a tax line that is printed but unreadable.
- Amounts in rupees as plain numbers. Dates as YYYY-MM-DD (Indian bills print DD/MM/YYYY). GSTIN = 15 characters (2 digits + 5 PAN letters + 4 digits + 1 letter + entity + Z + checksum, e.g. 09AAGCB6282L1Z6); watch closely for doubled letters (AA, BB, SS, 00) and confusable handwritten/thermal characters (0 vs O/D/Q, 1 vs I/L, 5 vs S, 8 vs B, E vs F, U vs V, C vs G). Never skip visual verification of handwritten PAN letters (cross-check against printed company/party initials if helpful).
- On POS thermal receipts, copy only the bill/invoice number itself; omit trailing classification suffixes printed on the same line (e.g. "Bill No : HFU006633-24-SAC :996331" → invoice_no is "HFU006633-24").
- Discounts: when a bill subtracts a Discount / Less Discount line after the item subtotal and shows a net amount before tax (or net Total on a zero-tax bill), taxable is the post-discount net pre-tax amount, NOT the pre-discount subtotal.
- Zero-tax bills / Bills of Supply / freight LR receipts: when cgst=0, sgst=0, igst=0, cess=0 and the document prints a single net "Total" or "Grand Total" without a separate "Taxable Value" label, set taxable equal to that printed net Total (NOT null).
- Disbursements / reimbursements: when an invoice separates non-taxable reimbursements (such as government fees or stamp duty) from taxable service fees, report taxable as the printed pre-tax taxable amount ("Total Before GST" / "Taxable Value") and report total as the final payable invoice total ("Total Amount After Tax" / "Grand Total"). Cross-check handwritten rupee totals against any "Amount in Words" / "Rupees in Words" line.
- On restaurant bills with a discretionary Service Charge before GST, taxable is the printed pre-tax item subtotal ("Bill Total" / "Sub Total"), not a newly recalculated total including Service Charge (unless no separate item subtotal is printed).
- seller = the business that issued the bill (supplier or transport carrier). buyer = "Bill to"/"Billed to"/"M/s" party. On transport lorry receipts or waybills showing both Consignor and Consignee, check Mode of Payment: if "To Pay" (paid by receiver on delivery), buyer is the Consignee; if "Paid" / billed to sender, buyer is the Consignor.
- cgst/sgst/igst/cess are the TOTAL tax amounts on the bill.
- If it is a notice/letter from the GST department (e.g. ASMT-10, DRC-01, REG-03, a show cause notice), set doc_type gst_notice and put the full notice text (up to 4000 characters) in notice_text.
- For a GST notice also fill "notice": type (DRC-01B, DRC-01C, ASMT-10 or other), ref_no, issued_on (YYYY-MM-DD), period (the tax period it is about, YYYY-MM; first month if it covers several) and amount (the total difference or tax amount the notice states, in rupees). null for anything not printed.
- A delivery challan: set job_work true only if it says the goods are sent for job work.
- If it is a GST registration certificate (REG-06), set doc_type gst_certificate and fill certificate.
- readable=false if the photo is too blurry or dark to read the key fields.`;

/** Fields the second reader checks. Names match the "unsure" names used when saving a bill. */
export const CHECKED_FIELDS = ["invoice_no", "invoice_date", "seller.gstin", "buyer.gstin", "taxable", "cgst", "sgst", "igst", "total"] as const;
export const crossSchema = z.object({ mismatched: z.array(z.enum(CHECKED_FIELDS)) });
export const gstinRecheckSchema = z.object({ gstin: z.string().nullable() });
export const confirmFieldSchema = z.object({ clearly_printed: z.boolean(), exact_value: z.string().nullable() });
export const confirmAmountSchema = z.object({ clearly_printed: z.boolean(), exact_amount: z.number().nullable() });

export const VERIFIER_SYSTEM = `You are checking another reader's work on an Indian GST document. Compare each field below with what is printed.
List a field in "mismatched" if the printed value is different, or if you cannot clearly see it while a value was given — including when any part of it is smudged, covered or faded (a value rebuilt from a partly hidden print is a mismatch). null means the reader found nothing; only list it if the value is clearly printed. A tax line given as 0 that is not printed on the bill (e.g. cgst/sgst on an IGST-only bill) is correct, not a mismatch.
Check GSTINs character-by-character against 15 characters (2 digits + 5 letters + 4 digits + 1 letter + 1 char + Z + 1 char); watch for doubled letters (AA vs A) and visually similar handwritten strokes (E vs F, 0 vs O, 1 vs I, 5 vs S, 8 vs B), and cross-check PAN letters against printed party initials where clear. On transport lorry receipts/waybills showing Consignor and Consignee, "To Pay" means buyer is the Consignee ("Paid" means Consignor). On POS receipts printing trailing "-SAC :..." on the Bill No. line (e.g. "HFU006633-24-SAC :996331"), omitting "-SAC :..." from invoice_no is correct, not a mismatch. On narrow thermal receipts, multi-segment slash bill numbers (e.g. "NNN/YYYY/NNNNNN") that are sharp and readable should be verified digit-by-digit rather than flagged as mismatched. On zero-tax bills or Bills of Supply (all tax lines 0), taxable matching the printed net Total is correct even if labelled "Total" rather than "Taxable Value"; if a Discount line was subtracted, taxable is the post-discount amount; if non-taxable disbursements appear alongside GST, "total" is the final Grand Total / Amount After Tax matching "Rupees in Words".
Dates are YYYY-MM-DD (bills print DD/MM/YYYY). Amounts are rupees. Do not do any arithmetic; compare printed values only. Reply ONLY with JSON.`;
