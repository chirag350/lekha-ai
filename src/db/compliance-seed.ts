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

export async function seedComplianceDemo(businessId: string, kind: "hardware" | "machine_shop") {
  const today = todayIST();
  const thisMonth = today.slice(0, 7), lastMonth = previousPeriod(thisMonth);
  const profile: Profile = kind === "hardware"
    ? { entity: "partnership", staff: "10_19", gst: "regular", food: "none", turnover: "2cr_5cr", tds: true, trade: false, factory: false }
    : { entity: "company", staff: "20_plus", gst: "regular", food: "none", turnover: "5cr_10cr", tds: true, trade: true, factory: true };
  const [biz] = await db.update(t.businesses).set({ complianceProfile: profile }).where(eq(t.businesses.id, businessId)).returning();
  await ensureInboxCode(biz.id);

  const licences: { kind: LicenceKind; number: string; validUntil: string }[] = kind === "hardware"
    ? [{ kind: "shops", number: "KA/BNG/SE/2021/004512", validUntil: addDays(today, 38) }, { kind: "trade", number: "BBMP/TL/2026/118230", validUntil: addDays(today, 205) }]
    : [{ kind: "factory", number: "KA/FAC/BNG/2019/2291", validUntil: addDays(today, 140) }];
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
      summary: { title: "TDS short payment of ₹1,240 for Q2", what: "TRACES found ₹1,240 of TDS (with interest) not fully paid for the July–September quarter. Pay it and file a correction statement.", steps: ["Pay ₹1,240 with challan ITNS 281.", "File a correction statement for Q2 on TRACES.", "Ask your accountant to check which payment was short."], category: "tds", kind: "notice", urgency: "act_now" },
      due: addDays(today, 14), amount: 1240, ref: "TRC/2026/Q2/884213", task: "Clear the TDS short payment (Q2) on TRACES",
    },
    {
      from: ["Sample · ESIC", "noreply@esic.gov.in"], daysAgo: 4,
      subject: `ESI contribution paid for ${monthName(lastMonth)} — challan acknowledgement`,
      body: `SAMPLE MAIL FOR THE DEMO.\nYour ESI contribution of ₹18,460 for the month of ${monthName(lastMonth)} has been received. Challan number 5201260011223. Employer code 53000123450001001.`,
      summary: { title: `ESI for ${monthName(lastMonth)} paid`, what: `ESIC confirms ₹18,460 was received for ${monthName(lastMonth)}. Nothing more to do for that month.`, steps: [], category: "esi", kind: "payment_receipt", urgency: "info" },
      amount: 18460, ref: "5201260011223", completes: { code: "ESI", periodKey: lastMonth },
    },
    {
      from: ["Sample · Labour Department, Karnataka", "noreply-labour@karnataka.gov.in"], daysAgo: 6,
      subject: "Renewal due: Shops and Commercial Establishments registration KA/BNG/SE/2021/004512",
      body: `SAMPLE MAIL FOR THE DEMO.\nYour registration under the Karnataka Shops and Commercial Establishments Act is valid until ${dmy(addDays(today, 38))}. Please apply for renewal on the e-Karmika portal before expiry.`,
      summary: { title: "Shops registration expires soon", what: `Your Shops and Establishments registration ends on ${dmy(addDays(today, 38))}. Apply to renew it before then.`, steps: ["Open the e-Karmika portal.", "Apply for renewal with the registration number.", "Pay the renewal fee and keep the receipt."], category: "licence", kind: "licence", urgency: "soon" },
      due: addDays(today, 38), ref: "KA/BNG/SE/2021/004512",
    },
    ...(nextAdvance ? [{
      from: ["Sample · Income Tax Department", "donotreply@incometax.gov.in"] as [string, string], daysAgo: 8,
      subject: `Reminder: advance tax instalment due on ${dmy(nextAdvance)}`,
      body: `SAMPLE MAIL FOR THE DEMO.\nThis is a reminder that the next instalment of advance tax is due on ${dmy(nextAdvance)}. Pay online through the e-Pay Tax service.`,
      summary: { title: `Advance tax due ${dmy(nextAdvance)}`, what: "A reminder that the next advance tax instalment is due. Pay the share of this year's tax due by that date.", steps: ["Work out the tax due so far with your accountant.", "Pay through e-Pay Tax on the income tax portal."], category: "income_tax" as const, kind: "reminder" as const, urgency: "soon" as const },
      due: nextAdvance, links: { code: "IT_ADVANCE", due: nextAdvance },
    }] : []),
    {
      from: ["Sample · PoS Mart offers", "offers@posmart.example"], daysAgo: 2, skipped: true,
      subject: "Year-end offers on billing machines", body: "", summary: { title: "", what: "", steps: [], category: "other", kind: "other", urgency: "info" },
    },
  ] : [
    {
      from: ["Sample · EPFO", "noreply@epfindia.gov.in"], daysAgo: 3,
      subject: `ECR filed and payment received for wage month ${monthName(lastMonth)}`,
      body: `SAMPLE MAIL FOR THE DEMO.\nThe ECR for wage month ${monthName(lastMonth)} has been filed and payment of ₹1,12,380 received. TRRN 3172611008841.`,
      summary: { title: `PF for ${monthName(lastMonth)} filed and paid`, what: `EPFO confirms the ECR and ₹1,12,380 payment for ${monthName(lastMonth)}.`, steps: [], category: "epf", kind: "acknowledgement", urgency: "info" },
      amount: 112380, ref: "3172611008841", completes: { code: "PF", periodKey: lastMonth },
    },
    {
      from: ["Sample · Karnataka State Pollution Control Board", "kspcb-noreply@karnataka.gov.in"], daysAgo: 5,
      subject: "Consent to Operate (CTO) — renewal reminder",
      body: `SAMPLE MAIL FOR THE DEMO.\nThe Consent for Operation of your unit (No. KSPCB/CTO/BNG/2023/7781) is valid up to ${dmy(addDays(today, 24))}. Apply for renewal through XGN at least 30 days before expiry.`,
      summary: { title: "Pollution consent (CTO) ends soon", what: `Your Consent to Operate is valid only till ${dmy(addDays(today, 24))}. The renewal should be filed at least 30 days before, so apply now.`, steps: ["Apply for CTO renewal on the KSPCB XGN portal.", "Attach the latest water and air analysis reports.", "Pay the consent fee."], category: "licence", kind: "licence", urgency: "act_now" },
      due: addDays(today, 24), ref: "KSPCB/CTO/BNG/2023/7781", licence: { kind: "pollution", number: "KSPCB/CTO/BNG/2023/7781", validUntil: addDays(today, 24) },
    },
    {
      from: ["Sample · Machine Tools Expo", "news@mtexpo.example"], daysAgo: 1, skipped: true,
      subject: "Register now: Machine Tools Expo 2027", body: "", summary: { title: "", what: "", steps: [], category: "other", kind: "other", urgency: "info" },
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
