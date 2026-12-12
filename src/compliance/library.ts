/**
 * The compliance library: every filing, payment and renewal Lekha knows about, who it applies to, and when it falls
 * due. Pure, tested code (tests/compliance.test.ts): the AI never works out a due date.
 *
 * Plain-words title / what it is / what happens if missed live in the message files (web.*.json → "cmp_lib.<code>"),
 * so they are shown in English, Hindi and Kannada. Each entry names its legal source.
 * Researched and checked on 2026-12-06; where a rule changed recently the entry says so.
 */
import { dueDatesFor, isQuarterEnd, type FilingFrequency } from "@/gst/qrmp";
import { nextPeriod } from "@/gst/period";
import { staffAtLeast, turnoverAbove, type Profile } from "./profile";

export type Area = "gst" | "income_tax" | "tds" | "payroll" | "food" | "company" | "trade" | "licence" | "mail";
export const AREAS: Area[] = ["gst", "income_tax", "tds", "payroll", "food", "company", "trade", "licence", "mail"];

export type CalCtx = { p: Profile; state: string | null; freq: FilingFrequency };
export type Due = { key: string; due: string };
/** Why an item applies to this business: a key in the message files (cmp.why_<key>). */
export type Why =
  | "gst_monthly" | "gst_qrmp" | "gst_comp" | "turnover_2cr" | "turnover_5cr" | "audit" | "everyone_tax" | "tds"
  | "staff_any" | "staff_10" | "staff_20" | "ka_staff" | "ka_business" | "other_state_staff" | "food_licence" | "food_manufacturer"
  | "company" | "llp" | "trade" | "directors" | "factory" | "shop";

export type Item = {
  code: string;
  area: Area;
  why: (c: CalCtx) => Why | null;
  /** Due dates between `from` and `to` (YYYY-MM-DD, both included). Items without it have no fixed date ("Also check"). */
  dues?: (c: CalCtx, from: string, to: string) => Due[];
  source: { name: string; url: string };
  /** Where in Lekha this is done, if it is. "{key}" is replaced by the period key. */
  link?: string;
};

const SRC = {
  cbic: "https://taxinformation.cbic.gov.in/",
  gst: "https://www.gst.gov.in/",
  it: "https://www.incometax.gov.in/iec/foportal/",
  itd: "https://www.incometaxindia.gov.in/",
  tds: "https://www.tdscpc.gov.in/",
  epfo: "https://www.epfindia.gov.in/",
  esic: "https://www.esic.gov.in/",
  labour: "https://labour.gov.in/",
  kapt: "https://pt.kar.nic.in/",
  fssai: "https://foscos.fssai.gov.in/",
  mca: "https://www.mca.gov.in/",
  dgft: "https://www.dgft.gov.in/",
};

// ── Date helpers (YYYY-MM-DD and YYYY-MM strings, no time zones) ─────────────

const pad = (n: number) => String(n).padStart(2, "0");
const ym = (y: number, m: number) => `${y}-${pad(m)}`;

/** Every month from the month of `from` minus `back` months up to the month of `to`. */
function months(from: string, to: string, back = 2): string[] {
  let [y, m] = from.slice(0, 7).split("-").map(Number);
  m -= back;
  while (m < 1) { m += 12; y -= 1; }
  const out: string[] = [];
  for (let p = ym(y, m); p <= to.slice(0, 7); p = nextPeriod(p)) out.push(p);
  return out;
}
const inWindow = (d: Due[], from: string, to: string) => d.filter((x) => x.due >= from && x.due <= to);
/** Financial years (by start year) that could have a due date in the window. */
const fys = (from: string, to: string) => {
  const out: number[] = [];
  for (let y = Number(from.slice(0, 4)) - 2; y <= Number(to.slice(0, 4)); y++) out.push(y);
  return out;
};
const years = (from: string, to: string) => {
  const out: number[] = [];
  for (let y = Number(from.slice(0, 4)); y <= Number(to.slice(0, 4)); y++) out.push(y);
  return out;
};

/** A monthly item: work for month P is due on `day` of the month after (key = P). */
const monthly = (day: (period: string) => string) => (_: CalCtx, from: string, to: string) =>
  inWindow(months(from, to).map((p) => ({ key: p, due: day(p) })), from, to);
/** Once a financial year: FY starting in year Y → due on the given month/day of year Y + offset. */
const yearly = (md: string, offset = 1) => (_: CalCtx, from: string, to: string) =>
  inWindow(fys(from, to).map((y) => ({ key: `FY:${y}`, due: `${y + offset}-${md}` })), from, to);
/** Once a calendar year on a fixed date. */
const everyYear = (md: string) => (_: CalCtx, from: string, to: string) =>
  inWindow(years(from, to).map((y) => ({ key: `Y:${y}`, due: `${y}-${md}` })), from, to);
/** Quarterly (Indian FY quarters ending Jun, Sep, Dec, Mar): key Q:<quarter-end month>. */
const quarterly = (due: Record<"06" | "09" | "12" | "03", (y: number) => string>) => (_: CalCtx, from: string, to: string) =>
  inWindow(months(from, to, 5).filter((p) => isQuarterEnd(p)).map((p) => {
    const [y, m] = p.split("-");
    return { key: `Q:${p}`, due: due[m as "06" | "09" | "12" | "03"](Number(y)) };
  }), from, to);

const gstKind = (kind: "GSTR1" | "GSTR3B" | "PMT06") => (c: CalCtx, from: string, to: string) =>
  inWindow(months(from, to).flatMap((p) => dueDatesFor(p, c.freq, c.state).filter((d) => d.kind === kind).map((d) => ({ key: p, due: d.due }))), from, to);

const regularGst = (c: CalCtx): Why | null => (c.p.gst === "regular" ? (c.freq === "QRMP" ? "gst_qrmp" : "gst_monthly") : null);
const isKA = (c: CalCtx) => c.state === "29";

// ── The library ──────────────────────────────────────────────────────────────

export const LIBRARY: Item[] = [
  // GST
  { code: "GST_GSTR1", area: "gst", why: regularGst, dues: gstKind("GSTR1"), link: "/app/return/{key}",
    source: { name: "CGST Rules 2017, Rule 59 (GSTR-1 by the 11th; QRMP by the 13th after the quarter)", url: SRC.cbic } },
  { code: "GST_GSTR3B", area: "gst", why: regularGst, dues: gstKind("GSTR3B"), link: "/app/return/{key}",
    source: { name: "CGST Rules 2017, Rule 61; Notification 82/2020-CT (QRMP: 22nd or 24th by State)", url: SRC.cbic } },
  { code: "GST_PMT06", area: "gst", why: (c) => (c.p.gst === "regular" && c.freq === "QRMP" ? "gst_qrmp" : null), dues: gstKind("PMT06"),
    source: { name: "CGST Rules 2017, Rule 61(1) proviso; Notification 85/2020-CT (PMT-06 by the 25th)", url: SRC.cbic } },
  { code: "GST_CMP08", area: "gst", why: (c) => (c.p.gst === "composition" ? "gst_comp" : null),
    dues: quarterly({ "06": (y) => `${y}-07-18`, "09": (y) => `${y}-10-18`, "12": (y) => `${y + 1}-01-18`, "03": (y) => `${y}-04-18` }),
    source: { name: "CGST Rules 2017, Rule 62 (CMP-08 by the 18th after each quarter)", url: SRC.cbic } },
  { code: "GST_GSTR4", area: "gst", why: (c) => (c.p.gst === "composition" ? "gst_comp" : null), dues: yearly("04-30"),
    source: { name: "CGST Rules 2017, Rule 62 (GSTR-4 by 30 April after the year)", url: SRC.cbic } },
  { code: "GST_GSTR9", area: "gst", why: (c) => (c.p.gst === "regular" && turnoverAbove(c.p, 2) ? "turnover_2cr" : null), dues: yearly("12-31"),
    source: { name: "CGST Act 2017, Section 44; Rule 80 (optional up to ₹2 crore, Notification 15/2025-CT)", url: SRC.cbic } },
  { code: "GST_GSTR9C", area: "gst", why: (c) => (c.p.gst === "regular" && turnoverAbove(c.p, 5) ? "turnover_5cr" : null), dues: yearly("12-31"),
    source: { name: "CGST Rules 2017, Rule 80(3) (self-certified reconciliation above ₹5 crore)", url: SRC.cbic } },

  // Income tax
  { code: "IT_ADVANCE", area: "income_tax", why: () => "everyone_tax",
    dues: (_, from, to) => inWindow(years(from, to).flatMap((y) => ["03-15", "06-15", "09-15", "12-15"].map((md) => ({ key: `D:${y}-${md}`, due: `${y}-${md}` }))), from, to),
    source: { name: "Income-tax Act 2025 (from 1 April 2026), advance tax: 15 June, 15 Sept, 15 Dec, 15 March", url: SRC.itd } },
  { code: "IT_ITR", area: "income_tax", why: (c) => (c.p.entity === "company" || turnoverAbove(c.p, 10) ? "audit" : "everyone_tax"),
    dues: (c, from, to) => (c.p.entity === "company" || turnoverAbove(c.p, 10) ? yearly("10-31") : yearly("08-31"))(c, from, to),
    source: { name: "Income-tax return due dates: 31 Aug for business without audit (Finance Act 2026), 31 Oct with audit", url: SRC.it } },
  { code: "IT_AUDIT", area: "income_tax", why: (c) => (turnoverAbove(c.p, 10) ? "audit" : null), dues: yearly("09-30"),
    source: { name: "Tax audit report due 30 September (tax audit above ₹10 crore, or ₹1 crore with more than 5% in cash)", url: SRC.itd } },

  // TDS
  { code: "TDS_PAY", area: "tds", why: (c) => (c.p.tds ? "tds" : null),
    dues: monthly((p) => (p.endsWith("-03") ? `${p.slice(0, 4)}-04-30` : `${nextPeriod(p)}-07`)),
    source: { name: "Income-tax Rules: TDS paid by the 7th of the next month (30 April for March)", url: SRC.tds } },
  { code: "TDS_RETURN", area: "tds", why: (c) => (c.p.tds ? "tds" : null),
    dues: quarterly({ "06": (y) => `${y}-07-31`, "09": (y) => `${y}-10-31`, "12": (y) => `${y + 1}-01-31`, "03": (y) => `${y}-05-31` }),
    source: { name: "Quarterly TDS statements: Form 138 (salary, was 24Q) and Form 140 (others, was 26Q) from 1 April 2026", url: SRC.tds } },
  { code: "TDS_CERT", area: "tds", why: (c) => (c.p.tds ? "tds" : null),
    dues: quarterly({ "06": (y) => `${y}-08-15`, "09": (y) => `${y}-11-15`, "12": (y) => `${y + 1}-02-15`, "03": (y) => `${y}-06-15` }),
    source: { name: "TDS certificates: Form 131 (was 16A) within 15 days of the quarterly statement; Form 130 (was 16) by 15 June", url: SRC.tds } },

  // Staff and payroll
  { code: "PAY_WAGES", area: "payroll", why: (c) => (staffAtLeast(c.p, 1) ? "staff_any" : null), dues: monthly((p) => `${nextPeriod(p)}-07`),
    source: { name: "Code on Wages 2019, Section 17 (in force from 21 Nov 2025): monthly wages by the 7th", url: SRC.labour } },
  { code: "PF", area: "payroll", why: (c) => (staffAtLeast(c.p, 20) ? "staff_20" : null), dues: monthly((p) => `${nextPeriod(p)}-15`),
    source: { name: "Code on Social Security 2020 (from 21 Nov 2025) and EPF Scheme: ECR and payment by the 15th; 20 or more staff", url: SRC.epfo } },
  { code: "ESI", area: "payroll", why: (c) => (staffAtLeast(c.p, 10) ? "staff_10" : null), dues: monthly((p) => `${nextPeriod(p)}-15`),
    source: { name: "Code on Social Security 2020 and ESI regulations: contribution by the 15th; 10 or more staff (wages up to ₹21,000)", url: SRC.esic } },
  { code: "PT_KA", area: "payroll", why: (c) => (isKA(c) && staffAtLeast(c.p, 1) ? "ka_staff" : null), dues: monthly((p) => `${nextPeriod(p)}-20`),
    source: { name: "Karnataka Tax on Professions, Trades, Callings and Employments Act 1976: ₹200 a month (₹300 in Feb) for salary ₹25,000+, from 1 April 2025", url: SRC.kapt } },
  { code: "PT_KA_ENROL", area: "payroll", why: (c) => (isKA(c) ? "ka_business" : null), dues: everyYear("04-30"),
    source: { name: "Karnataka Professional Tax Act 1976: enrolled businesses pay ₹2,500 a year by 30 April", url: SRC.kapt } },
  { code: "PT_OTHER", area: "payroll", why: (c) => (!isKA(c) && staffAtLeast(c.p, 1) ? "other_state_staff" : null),
    source: { name: "State professional tax laws (rates and dates differ by State)", url: SRC.labour } },
  { code: "LABOUR_LETTERS", area: "payroll", why: (c) => (staffAtLeast(c.p, 1) ? "staff_any" : null),
    source: { name: "OSH Code 2020, Section 6(1)(f) (in force from 21 Nov 2025): appointment letter to every worker", url: SRC.labour } },

  // Food
  { code: "FSSAI_ANNUAL_FEE", area: "food", why: (c) => (c.p.food !== "none" ? "food_licence" : null),
    source: { name: "FSSAI Perpetual Validity Circular (w.e.f. 1 April 2026): annual FoSCoS fee prevents automatic deemed suspension; FSS Act s.63", url: SRC.fssai } },
  { code: "FSSAI_D1", area: "food", why: (c) => ((c.p.food === "state" || c.p.food === "central") && c.p.foodManufacturer ? "food_manufacturer" : null), dues: yearly("05-31"),
    source: { name: "FSS Regulations 2011, Reg 2.1.13: Form D-1 by 31 May for licensed manufacturers, repackers & importers (₹100/day capped at 5× annual fee)", url: SRC.fssai } },

  // Company and LLP
  { code: "ROC_DPT3", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null), dues: yearly("06-30"),
    source: { name: "Companies (Acceptance of Deposits) Rules 2014, Rule 16A: DPT-3 by 30 June", url: SRC.mca } },
  { code: "ROC_AGM", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null), dues: yearly("09-30"),
    source: { name: "Companies Act 2013, Section 96: annual general meeting within six months of year end (by 30 Sept)", url: SRC.mca } },
  { code: "ROC_ADT1", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null), dues: yearly("10-14"),
    source: { name: "Companies Act 2013, Section 139: ADT-1 within 15 days of the AGM", url: SRC.mca } },
  { code: "ROC_AOC4", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null), dues: yearly("10-29"),
    source: { name: "Companies Act 2013, Section 137: AOC-4 within 30 days of the AGM", url: SRC.mca } },
  { code: "ROC_MGT7", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null), dues: yearly("11-28"),
    source: { name: "Companies Act 2013, Section 92: MGT-7 / MGT-7A within 60 days of the AGM", url: SRC.mca } },
  { code: "ROC_MSME1", area: "company", why: (c) => (c.p.entity === "company" ? "company" : null),
    dues: (_, from, to) => inWindow(years(from, to).flatMap((y) => [{ key: `H:${y}-03`, due: `${y}-04-30` }, { key: `H:${y}-09`, due: `${y}-10-31` }]), from, to),
    source: { name: "Companies Act 2013, Section 405; MSME-1 order: half-yearly if you owe micro or small suppliers for over 45 days", url: SRC.mca } },
  { code: "ROC_DIR3KYC", area: "company", why: (c) => (c.p.entity === "company" || c.p.entity === "llp" ? "directors" : null),
    source: { name: "Companies (Appointment and Qualification of Directors) Amendment Rules 2025: DIR-3 KYC once in 3 years, from 31 March 2026", url: SRC.mca } },
  { code: "LLP_FORM11", area: "company", why: (c) => (c.p.entity === "llp" ? "llp" : null), dues: yearly("05-30"),
    source: { name: "LLP Act 2008, Section 35; LLP Rules 2009, Rule 25: Form 11 by 30 May", url: SRC.mca } },
  { code: "LLP_FORM8", area: "company", why: (c) => (c.p.entity === "llp" ? "llp" : null), dues: yearly("10-30"),
    source: { name: "LLP Act 2008, Section 34; LLP Rules 2009, Rule 24: Form 8 by 30 October", url: SRC.mca } },

  // Import / export
  { code: "IEC_UPDATE", area: "trade", why: (c) => (c.p.trade ? "trade" : null), dues: everyYear("06-30"),
    source: { name: "Foreign Trade Policy 2023, para 2.13: update your IEC every year between April and June", url: SRC.dgft } },

  // Licences with no fixed date: their renewal comes from the expiry date you add.
  { code: "LIC_SHOPS", area: "licence", why: (c) => (staffAtLeast(c.p, 1) ? "staff_any" : "shop"),
    source: { name: "State Shops and Commercial Establishments Act (Karnataka: 1961 Act and 2023 amendment)", url: SRC.labour } },
  { code: "LIC_FACTORY", area: "licence", why: (c) => (c.p.factory ? "factory" : null),
    source: { name: "OSH Code 2020 (factory licence) and State Pollution Control Board consent to operate", url: SRC.labour } },
];

export const LIB = new Map(LIBRARY.map((i) => [i.code, i]));

/** Licence renewal, mail, and owner-created custom tasks are not in LIBRARY; they use these codes. */
export const RENEW = (kind: string) => `RENEW_${kind.toUpperCase()}`;
export const MAIL = "MAIL";
export const CUSTOM = "CUSTOM";

export type PlanEntry = { item: Item; why: Why; dues: Due[] };

/** What applies to this business, with every due date between `from` and `to`. */
export function plan(c: CalCtx, from: string, to: string): PlanEntry[] {
  const out: PlanEntry[] = [];
  for (const item of LIBRARY) {
    const why = item.why(c);
    if (!why) continue;
    out.push({ item, why, dues: item.dues ? item.dues(c, from, to) : [] });
  }
  return out;
}

/** Lekha's own GST returns cover these: they are marked done when the return is filed here. */
export const DONE_BY_RETURN = new Set(["GST_GSTR1", "GST_GSTR3B"]);
