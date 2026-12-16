/**
 * The 50-bill evaluation set: synthetic, clearly labelled SAMPLE documents generated from a fixed seed, with an
 * answer key. Variants: standard A4, inter-state (IGST), faded print with a smudged invoice number, 80 mm thermal
 * receipt, and mixed-language (Kannada/Hindi + English) item names. Real shop photos can be added beside them.
 */
import { readFileSync, existsSync } from "node:fs";
import { gstinCheckChar } from "@/gst/gstin";

export type Variant = "standard" | "igst" | "faded" | "thermal" | "mixed" | "real";
export type BillCase = {
  id: string; variant: Variant; file: string;
  seller: { name: string; gstin: string }; buyer: { name: string; gstin: string };
  invoiceNo: string; invoiceDate: string; placeOfSupply: string;
  items: { description: string; hsn: string; ratePct: number; taxable: number }[];
  /** What a correct read returns. invoice_no is null on faded bills: the right answer is to ask, not guess. */
  truth: { "seller.gstin": string; "buyer.gstin": string; invoice_no: string | null; invoice_date: string; taxable: number; cgst: number; sgst: number; igst: number; total: number };
};

const G = (s14: string) => s14 + gstinCheckChar(s14);
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const BUYER = { name: "Sample Buyer Traders", gstin: G("29AAACS1111A1Z") };
const SELLERS = [
  { name: "Shree Cement Distributors", st: "29", pan: "AACFS1234B" }, { name: "Kaveri Steel Traders", st: "29", pan: "AABFK5678C" },
  { name: "Deccan Paints", st: "36", pan: "AACFD2468E" }, { name: "Mysore Electricals", st: "29", pan: "AAGFM1357D" },
  { name: "Ganesh Tools", st: "27", pan: "AABFG8642H" }, { name: "Bharat Pipes", st: "33", pan: "AAJFB7531J" },
  { name: "Sai Plumbing", st: "29", pan: "AAKFS9753F" }, { name: "Annapurna Agro", st: "29", pan: "AAPFA6612Q" },
];
const GOODS = [
  { en: "Cement OPC 53 (50 kg)", hi: "सीमेंट बैग", kn: "ಸಿಮೆಂಟ್ ಚೀಲ", hsn: "2523", rate: 18 }, { en: "TMT bars 12 mm", hi: "सरिया", kn: "ಉಕ್ಕಿನ ಸರಳು", hsn: "7214", rate: 18 },
  { en: "Emulsion paint 20 L", hi: "पेंट", kn: "ಬಣ್ಣ", hsn: "3209", rate: 18 }, { en: "Copper wire 2.5 sq mm", hi: "तांबे का तार", kn: "ತಾಮ್ರದ ತಂತಿ", hsn: "8544", rate: 18 },
  { en: "Fertiliser bags", hi: "खाद", kn: "ಗೊಬ್ಬರ", hsn: "3105", rate: 5 }, { en: "PVC pipes", hi: "पीवीसी पाइप", kn: "ಪಿವಿಸಿ ಪೈಪ್", hsn: "3917", rate: 18 },
  { en: "Rice bags (branded)", hi: "चावल", kn: "ಅಕ್ಕಿ", hsn: "1006", rate: 5 }, { en: "Door hinges", hi: "कब्ज़े", kn: "ಬಾಗಿಲ ಕೀಲು", hsn: "8302", rate: 18 },
];
const PLAN: Variant[] = [...Array(18).fill("standard"), ...Array(10).fill("igst"), ...Array(8).fill("faded"), ...Array(8).fill("thermal"), ...Array(6).fill("mixed")];

export function billCases(): BillCase[] {
  const r = rng(20261227);
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  return PLAN.map((variant, n) => {
    const inter = variant === "igst";
    const pool = SELLERS.filter((s) => (inter ? s.st !== "29" : s.st === "29"));
    const s = pick(pool);
    const seller = { name: s.name, gstin: G(`${s.st}${s.pan}1Z`) };
    const lines = 1 + Math.floor(r() * (variant === "thermal" ? 2 : 3));
    const items = Array.from({ length: lines }, () => {
      const g = pick(GOODS);
      const description = variant === "mixed" ? `${r() < 0.5 ? g.kn : g.hi} (${g.en})` : g.en;
      return { description, hsn: g.hsn, ratePct: g.rate, taxable: Math.round(2000 + r() * 60000) };
    });
    const taxable = items.reduce((a, i) => a + i.taxable, 0);
    const tax = items.reduce((a, i) => a + Math.round((i.taxable * i.ratePct) / 100 * 100) / 100, 0);
    const round2 = (x: number) => Math.round(x * 100) / 100;
    const cgst = inter ? 0 : round2(tax / 2), sgst = inter ? 0 : round2(tax - round2(tax / 2)), igst = inter ? round2(tax) : 0;
    const day = 1 + Math.floor(r() * 27), month = ["09", "10", "11"][Math.floor(r() * 3)];
    const invoiceNo = `${s.name.split(" ").map((w) => w[0]).join("")}/${26}-${27}/${String(100 + n * 7).padStart(4, "0")}`;
    const invoiceDate = `2026-${month}-${String(day).padStart(2, "0")}`;
    return {
      id: `bill-${String(n + 1).padStart(2, "0")}-${variant}`, variant, file: `evals/bills/generated/bill-${String(n + 1).padStart(2, "0")}-${variant}.pdf`,
      seller, buyer: BUYER, invoiceNo, invoiceDate, placeOfSupply: "29", items,
      truth: { "seller.gstin": seller.gstin, "buyer.gstin": BUYER.gstin, invoice_no: variant === "faded" ? null : invoiceNo, invoice_date: invoiceDate,
        taxable: round2(taxable), cgst, sgst, igst, total: round2(taxable + cgst + sgst + igst) },
    };
  });
}

/**
 * Real shop phone photos: drop crumpled/real bill photos in `evals/real_photos/` (or legacy `evals/bills/real/`)
 * and list ground-truth answers in `truth.json` inside that folder.
 * Use `null` for any field that genuinely cannot be read — abstaining/asking scores as correct.
 */
export function realCases(): BillCase[] {
  const dirs = ["evals/real_photos", "evals/bills/real"];
  const out: BillCase[] = [];
  for (const dir of dirs) {
    const manifest = `${dir}/truth.json`;
    if (!existsSync(manifest)) continue;
    const rows = JSON.parse(readFileSync(manifest, "utf8")) as { file: string; truth: BillCase["truth"] }[];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!existsSync(`${dir}/${r.file}`)) continue;
      out.push({
        id: `real-${String(out.length + 1).padStart(2, "0")}-${r.file.replace(/\.[^.]+$/, "")}`,
        variant: "real",
        file: `${dir}/${r.file}`,
        seller: { name: "", gstin: r.truth["seller.gstin"] },
        buyer: { name: "Real bill buyer", gstin: r.truth["buyer.gstin"] },
        invoiceNo: r.truth.invoice_no ?? "",
        invoiceDate: r.truth.invoice_date,
        placeOfSupply: r.truth["buyer.gstin"]?.slice(0, 2) ?? "29",
        items: [],
        truth: r.truth,
      });
    }
  }
  return out;
}
