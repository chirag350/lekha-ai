import { and, eq } from "drizzle-orm";
import { db, t } from "@/db";
import type { MailSummary } from "@/db/schema";
import type { Profile, LicenceKind } from "@/compliance/profile";
import { plan, MAIL } from "@/compliance/library";
import { syncTasks } from "@/compliance/tasks";
import { ensureInboxCode } from "@/compliance/setup";
import { addDays, previousPeriod, todayIST } from "@/gst/period";

/**
 * Compliance for the labelled demo businesses: a profile, licences and SAMPLE mails (sender names start with
 * "Sample ·"). Dates are relative to the day it runs, so the list always looks like a live month.
 * Mail summaries are written here, as the Inbox agent would; nothing is sent to anyone (demo businesses never notify).
 */
type SeedMail = {
  from: [string, string]; subject: string; body: string; summary: Omit<MailSummary, "lang">;
  due?: string | null; amount?: number | null; ref?: string | null;
  /** Closes this library task (code + period key). */
  completes?: { code: string; periodKey: string };
  /** Links the library task with this code and due date. */
  links?: { code: string; due: string };
  /** Adds its own task with this due date. */
  task?: string;
  licence?: { kind: LicenceKind; number: string; validUntil: string };
  skipped?: boolean;
  daysAgo: number;
};

export const DEMO_PROFILES: Record<"hardware" | "machine_shop" | "canteen", Profile> = {
  hardware: { entity: "partnership", staff: "10_19", gst: "regular", food: "none", turnover: "2cr_5cr", tds: true, trade: false, factory: false },
  machine_shop: { entity: "company", staff: "20_plus", gst: "regular", food: "none", turnover: "5cr_10cr", tds: true, trade: true, factory: true },
  canteen: { entity: "proprietor", staff: "10_19", gst: "regular", food: "state", turnover: "upto_2cr", tds: true, trade: false, factory: false },
};

export async function seedComplianceDemo(businessId: string, kind: "hardware" | "machine_shop" | "canteen") {
  const today = todayIST();
  const thisMonth = today.slice(0, 7), lastMonth = previousPeriod(thisMonth);
  const profile: Profile = DEMO_PROFILES[kind];
  const [biz] = await db.update(t.businesses).set({ complianceProfile: profile }).where(eq(t.businesses.id, businessId)).returning();
  await ensureInboxCode(biz.id);

  const licences: { kind: LicenceKind; number: string; validUntil: string }[] = kind === "hardware"
    ? [{ kind: "shops", number: "KA/BNG/SE/2021/004512", validUntil: addDays(today, 38) }, { kind: "trade", number: "BBMP/TL/2026/118230", validUntil: addDays(today, 205) }]
    : kind === "machine_shop"
      ? [{ kind: "factory", number: "KA/FAC/BNG/2019/2291", validUntil: addDays(today, 140) }]
      : [{ kind: "fssai", number: "11226334000891", validUntil: addDays(today, 21) }, { kind: "shops", number: "KA/BNG/SE/2024/009118", validUntil: addDays(today, 180) }];
  for (const l of licences) await db.insert(t.licences).values({ businessId: biz.id, ...l, source: "demo" });

  const nextAdvance = plan({ p: profile, state: biz.stateCode, freq: biz.filingFrequency }, today, addDays(today, 120))
    .find((e) => e.item.code === "IT_ADVANCE")?.dues[0]?.due;
  const monthName = (p: string) => new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${p}-01T00:00:00Z`));
  const dmy = (iso: string) => `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}`;

  const mails: SeedMail[] = kind === "hardware" ? [
    {
      from: ["Sample · TRACES (TDS)", "contactus@tdscpc.gov.in"], daysAgo: 1,
      subject: `Intimation of short payment — TAN BLRM12345D — Q2 ${today.slice(0, 4)}-${String((Number(today.slice(0, 4)) + 1) % 100).padStart(2, "0")}`,
      body: "SAMPLE MAIL FOR THE DEMO.\nDear Deductor,\nProcessing of your Form 140 statement for Q2 found a short payment of ₹1,240 and interest on late payment. Please pay the default amount using challan ITNS 281 and file a correction statement within 15 days.\nReference: TRC/2026/Q2/884213",
      summary: { title: "₹1,240 TDS short payment (Q2) — pay in 14 days", what: "TRACES found ₹1,240 of TDS short payment for Q2. Pay via challan ITNS 281 and file a correction statement within 15 days (check with a CA if unsure).", steps: ["Pay ₹1,240 with challan ITNS 281.", "File a correction statement for Q2 on TRACES.", "Check which deductee payment was short."], category: "tds", kind: "notice", urgency: "act_now" },
      due: addDays(today, 14), amount: 1240, ref: "TRC/2026/Q2/884213", task: "Clear the ₹1,240 TDS short payment (Q2) on TRACES",
    },
    {
      from: ["Sample · Shree Cement Distributors", "billing@shreecement.example"], daysAgo: 2,
      subject: "Tax Invoice SCD/1184 — ₹75,520 (PDF attached)",
      body: "SAMPLE FORWARDED BILL FOR THE DEMO.\nPlease find attached Tax Invoice SCD/1184 dated 03-11-2026 for Cement OPC 53 (Taxable ₹64,000 + CGST ₹5,760 + SGST ₹5,760 = ₹75,520). Udyam Micro Enterprise MSME.",
      summary: { title: "Vendor bill: Shree Cement ₹75,520 (SCD/1184)", what: "Forwarded purchase PDF read into your register (₹11,520 GST credit safe). Pay within the 45-day MSME Section 43B(h) cutoff to keep full tax deduction.", steps: ["Review bill SCD/1184 in your Bills register.", "Pay before the 45-day MSME Section 43B(h) limit."], category: "gst", kind: "supplier_invoice", urgency: "soon", supplierBill: true },
      due: addDays(today, 6), amount: 75520, ref: "SCD/1184", task: "Section 43B(h): Pay Micro/Small supplier Shree Cement (₹75,520) before 45-day cutoff",
    },
    {
      from: ["Sample · ESIC", "noreply@esic.gov.in"], daysAgo: 4,
      subject: `ESI contribution paid for ${monthName(lastMonth)} — challan acknowledgement`,
      body: `SAMPLE MAIL FOR THE DEMO.\nYour ESI contribution of ₹18,460 for the month of ${monthName(lastMonth)} has been received. Challan number 5201260011223. Employer code 53000123450001001.`,
      summary: { title: `ESI for ${monthName(lastMonth)} paid (₹18,460)`, what: `ESIC confirms ₹18,460 was received for ${monthName(lastMonth)} (12 staff — ESI applies, not PF). Nothing more to do for that month.`, steps: [], category: "esi", kind: "payment_receipt", urgency: "info" },
      amount: 18460, ref: "5201260011223", completes: { code: "ESI", periodKey: lastMonth },
    },
    {
      from: ["Sample · Labour Department, Karnataka", "noreply-labour@karnataka.gov.in"], daysAgo: 6,
      subject: "Renewal due: Shops and Commercial Establishments registration KA/BNG/SE/2021/004512",
      body: `SAMPLE MAIL FOR THE DEMO.\nYour registration under the Karnataka Shops and Commercial Establishments Act is valid until ${dmy(addDays(today, 38))}. Please apply for renewal on the e-Karmika portal before expiry.`,
      summary: { title: `Shops registration expires ${dmy(addDays(today, 38))}`, what: `Your Shops and Establishments registration ends in 38 days. Apply on e-Karmika before expiry.`, steps: ["Open the e-Karmika portal.", "Apply for renewal with KA/BNG/SE/2021/004512.", "Pay the renewal fee and keep the receipt."], category: "licence", kind: "licence", urgency: "soon" },
      due: addDays(today, 38), ref: "KA/BNG/SE/2021/004512",
    },
    ...(nextAdvance ? [{
      from: ["Sample · Income Tax Department", "donotreply@incometax.gov.in"] as [string, string], daysAgo: 8,
      subject: `Reminder: advance tax instalment due on ${dmy(nextAdvance)}`,
      body: `SAMPLE MAIL FOR THE DEMO.\nThis is a reminder that the next instalment of advance tax is due on ${dmy(nextAdvance)}. Pay online through the e-Pay Tax service.`,
      summary: { title: `Advance tax instalment due ${dmy(nextAdvance)}`, what: "Advance tax instalment is due. Pay through e-Pay Tax on the income tax portal.", steps: ["Check estimated tax due for the year (ask your CA if unsure).", "Pay through e-Pay Tax on incometax.gov.in."], category: "income_tax" as const, kind: "reminder" as const, urgency: "soon" as const },
      due: nextAdvance, links: { code: "IT_ADVANCE", due: nextAdvance },
    }] : []),
    {
      from: ["Sample · PoS Mart offers", "offers@posmart.example"], daysAgo: 2, skipped: true,
      subject: "Year-end offers on billing machines", body: "", summary: { title: "", what: "", steps: [], category: "other", kind: "other", urgency: "info" },
    },
  ] : kind === "machine_shop" ? [
    {
      from: ["Sample · TRACES (TDS)", "contactus@tdscpc.gov.in"], daysAgo: 1,
      subject: "Intimation of TDS short payment — ₹3,450 — Q2 Form 140",
      body: "SAMPLE MAIL FOR THE DEMO.\nProcessing of your Form 140 statement found a TDS short payment of ₹3,450. Pay using challan ITNS 281 within 10 days to avoid 1.5%/month interest.\nReference: TRC/2026/Q2/991042",
      summary: { title: "₹3,450 TDS short payment (TRACES) — due in 10 days", what: "TRACES flagged ₹3,450 TDS short payment. Pay via challan ITNS 281 and file correction on TRACES.", steps: ["Pay ₹3,450 via challan ITNS 281.", "File correction statement on TRACES."], category: "tds", kind: "notice", urgency: "act_now" },
      due: addDays(today, 10), amount: 3450, ref: "TRC/2026/Q2/991042", task: "Clear ₹3,450 TRACES TDS short payment (ITNS 281)",
    },
    {
      from: ["Sample · Peenya Tools & Inserts", "accounts@peenyatools.example"], daysAgo: 2,
      subject: "Invoice PTI/931 — ₹22,302 (PDF attached) · Micro MSME Supplier",
      body: "SAMPLE FORWARDED BILL FOR THE DEMO.\nInvoice PTI/931 for HSS drills and taps: ₹18,900 taxable + ₹3,402 GST = ₹22,302. Registered Micro Enterprise (Udyam). Payment due within 45 days under Section 43B(h).",
      summary: { title: "Vendor bill: Peenya Tools ₹22,302 · 43B(h) cutoff in 5d", what: "Forwarded vendor PDF bill extracted into Bills (₹3,402 GST credit). Unpaid Micro/Small MSME bill approaches 45-day Section 43B(h) cutoff — pay on time to avoid 30% tax disallowance.", steps: ["Verify PTI/931 in your Bills register.", "Pay ₹22,302 before day 45 to preserve Section 43B(h) deduction."], category: "income_tax", kind: "supplier_invoice", urgency: "act_now", supplierBill: true },
      due: addDays(today, 5), amount: 22302, ref: "PTI/931", task: "Section 43B(h): Pay MSME supplier Peenya Tools ₹22,302 before 45-day cutoff",
    },
    {
      from: ["Sample · EPFO", "noreply@epfindia.gov.in"], daysAgo: 3,
      subject: `ECR filed and payment received for wage month ${monthName(lastMonth)}`,
      body: `SAMPLE MAIL FOR THE DEMO.\nThe ECR for wage month ${monthName(lastMonth)} has been filed and payment of ₹1,12,380 received. TRRN 3172611008841.`,
      summary: { title: `PF for ${monthName(lastMonth)} filed and paid`, what: `EPFO confirms the ECR and ₹1,12,380 payment for ${monthName(lastMonth)} (20+ staff unit).`, steps: [], category: "epf", kind: "acknowledgement", urgency: "info" },
      amount: 112380, ref: "3172611008841", completes: { code: "PF", periodKey: lastMonth },
    },
    {
      from: ["Sample · Karnataka State Pollution Control Board", "kspcb-noreply@karnataka.gov.in"], daysAgo: 5,
      subject: "Consent to Operate (CTO) — renewal reminder",
      body: `SAMPLE MAIL FOR THE DEMO.\nThe Consent for Operation of your unit (No. KSPCB/CTO/BNG/2023/7781) is valid up to ${dmy(addDays(today, 24))}. Apply for renewal through XGN at least 30 days before expiry.`,
      summary: { title: `Pollution consent (CTO) ends ${dmy(addDays(today, 24))}`, what: `Your Consent to Operate is valid only till ${dmy(addDays(today, 24))}. Apply on KSPCB XGN now.`, steps: ["Apply for CTO renewal on KSPCB XGN.", "Attach latest water and air reports.", "Pay the consent fee."], category: "licence", kind: "licence", urgency: "act_now" },
      due: addDays(today, 24), ref: "KSPCB/CTO/BNG/2023/7781", licence: { kind: "pollution", number: "KSPCB/CTO/BNG/2023/7781", validUntil: addDays(today, 24) },
    },
    {
      from: ["Sample · Machine Tools Expo", "news@mtexpo.example"], daysAgo: 1, skipped: true,
      subject: "Register now: Machine Tools Expo 2027", body: "", summary: { title: "", what: "", steps: [], category: "other", kind: "other", urgency: "info" },
    },
  ] : [
    {
      from: ["Sample · FoSCoS (FSSAI)", "foscos-noreply@fssai.gov.in"], daysAgo: 1,
      subject: "Action Required: Annual FoSCoS Fee & Form D-1 due — Licence 11226334000891",
      body: `SAMPLE MAIL FOR THE DEMO.\nEffective 1 April 2026, FSSAI licences hold perpetual validity subject to paying the annual FoSCoS fee by ${dmy(addDays(today, 21))} (missed annual fee triggers automatic deemed suspension). Also file Form D-1 annual return by 31 May (even if ₹0 turnover) to avoid ₹100/day penalty (capped at 5× annual fee — preventing the real ₹20,000 fine case).`,
      summary: { title: "₹20,000 FSSAI fine risk — Annual FoSCoS fee & Form D-1", what: `Pay your annual FoSCoS fee by ${dmy(addDays(today, 21))} to prevent automatic deemed suspension under post-April 2026 perpetual licence rules, and file Form D-1 by 31 May (₹100/day late fee up to 5× annual fee, even on nil turnover).`, steps: ["Log in to foscos.fssai.gov.in and pay annual licence fee.", "File Form D-1 annual return by 31 May (even if ₹0 sales).", "Keep receipt in Lekha so T-30/T-7/T-1 alerts close."], category: "fssai", kind: "licence", urgency: "act_now" },
      due: addDays(today, 21), amount: 2000, ref: "11226334000891", licence: { kind: "fssai", number: "11226334000891", validUntil: addDays(today, 21) },
    },
    {
      from: ["Sample · Kaveri Dairy & Provisions", "billing@kaveridairy.example"], daysAgo: 2,
      subject: "Purchase Invoice KDP/412 — ₹88,200 (PDF attached)",
      body: "SAMPLE FORWARDED BILL FOR THE DEMO.\nInvoice KDP/412 for cooking oil & dry rations: ₹84,000 + ₹4,200 GST = ₹88,200. Registered Small MSME supplier — Section 43B(h) 45-day payment window applies.",
      summary: { title: "Vendor bill: Kaveri Dairy ₹88,200 · 43B(h) due in 6d", what: "Forwarded purchase PDF extracted into Bills (₹4,200 GST credit safe). Pay within 45 days under Section 43B(h) to avoid tax disallowance.", steps: ["Review KDP/412 in Bills.", "Pay ₹88,200 before the 45-day MSME cutoff."], category: "income_tax", kind: "supplier_invoice", urgency: "soon", supplierBill: true },
      due: addDays(today, 6), amount: 88200, ref: "KDP/412", task: "Section 43B(h): Pay Small MSME supplier Kaveri Dairy ₹88,200 before 45-day cutoff",
    },
    {
      from: ["Sample · ESIC", "noreply@esic.gov.in"], daysAgo: 3,
      subject: `ESI contribution due for ${monthName(lastMonth)} (12 canteen staff)`,
      body: `SAMPLE MAIL FOR THE DEMO.\nMonthly ESI contribution for 12 staff is due by the 15th on esic.gov.in. (Note: 12 staff triggers ESI, not PF.)`,
      summary: { title: `ESI due 15th for 12 staff (PF not required)`, what: "With 12 staff, monthly ESI applies by the 15th; mandatory EPF starts only at 20+ staff.", steps: ["Submit monthly ESI challan on esic.gov.in by the 15th."], category: "esi", kind: "reminder", urgency: "soon" },
      due: addDays(today, 5), links: { code: "ESI", due: addDays(today, 5) },
    },
  ];

  for (const l of mails.filter((m) => m.licence)) await db.insert(t.licences).values({ businessId: biz.id, ...l.licence!, source: "demo" });
  await syncTasks(biz, today);

  for (const [i, m] of mails.entries()) {
    const receivedAt = new Date(Date.now() - m.daysAgo * 86400_000 - i * 3600_000);
    const [row] = await db.insert(t.inboundEmails).values({
      businessId: biz.id, messageId: `demo-${biz.id}-${i}`, fromName: m.from[0], fromAddr: m.from[1], subject: m.subject, receivedAt, routedBy: "demo",
      status: m.skipped ? "skipped" : "done", relevant: !m.skipped, processedAt: receivedAt,
      summary: m.skipped ? null : { ...m.summary, lang: "en" }, bodyText: m.skipped ? null : m.body,
      dueDate: m.due ?? null, amountPaise: m.amount != null ? Math.round(m.amount * 100) : null, refNo: m.ref ?? null,
    }).returning();
    let taskId: string | null = null;
    if (m.completes) {
      const [task] = await db.update(t.complianceTasks).set({ status: "done", doneVia: "mail", doneAt: receivedAt, emailId: row.id })
        .where(and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.code, m.completes.code), eq(t.complianceTasks.periodKey, m.completes.periodKey))).returning();
      taskId = task?.id ?? null;
    } else if (m.links) {
      const task = await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.code, m.links.code), eq(t.complianceTasks.dueDate, m.links.due)) });
      taskId = task?.id ?? null;
    } else if (m.licence || m.summary.kind === "licence") {
      const kindFor = m.licence?.kind ?? "shops";
      const lic = await db.query.licences.findFirst({ where: and(eq(t.licences.businessId, biz.id), eq(t.licences.kind, kindFor)) });
      const task = lic ? await db.query.complianceTasks.findFirst({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.periodKey, `LIC:${lic.id}`)) }) : null;
      taskId = task?.id ?? null;
    } else if (m.task && m.due) {
      const [task] = await db.insert(t.complianceTasks).values({ businessId: biz.id, code: MAIL, periodKey: `MAIL:${row.id}`, dueDate: m.due, title: m.task, emailId: row.id }).returning();
      taskId = task.id;
    }
    if (taskId) {
      await db.update(t.inboundEmails).set({ taskId }).where(eq(t.inboundEmails.id, row.id));
      if (!m.completes) await db.update(t.complianceTasks).set({ emailId: row.id }).where(and(eq(t.complianceTasks.id, taskId), eq(t.complianceTasks.status, "open")));
    }
  }
  // A filing done last month, so "Done recently" isn't empty: wages for last month were paid on time.
  await db.update(t.complianceTasks).set({ status: "done", doneVia: "person", doneAt: new Date(Date.now() - 2 * 86400_000) })
    .where(and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.code, "PAY_WAGES"), eq(t.complianceTasks.periodKey, lastMonth)));
}
