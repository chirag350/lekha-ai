import {
  pgTable, uuid, text, timestamp, boolean, bigint, integer, jsonb, date, primaryKey, uniqueIndex, index, vector,
} from "drizzle-orm/pg-core";
// Type-only, relative imports: drizzle-kit loads this file without the "@/" path alias.
import type { ImsStatus } from "../gst/ims";
import type { BlockedHit } from "../gst/blocked";
import type { NoticeType, Explanation } from "../gst/notices";
import type { Profile, LicenceKind } from "../compliance/profile";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
/** Money is always stored as integer paise. */
const paise = (name: string) => bigint(name, { mode: "number" }).notNull().default(0);

export type Lang = "en" | "hi" | "kn";
export type Role = "owner" | "accountant" | "janai_operator";
export type FilingFrequency = "MONTHLY" | "QRMP";
/** Which side of the books a bill is on is `kind` (purchase/sale); `docType` is the kind of document. */
/** DELIVERY_CHALLAN moves goods (e-way bill checks) but never enters a return or tax credit. */
export type DocType = "PURCHASE" | "SALE" | "CREDIT_NOTE" | "DEBIT_NOTE" | "DELIVERY_CHALLAN";
export type ReversalKind = "FULL" | "PARTIAL" | "NO_REVERSAL";
export type PaymentStatus = "UNPAID" | "PART_PAID" | "PAID";
export type { ImsStatus };
export type Channel = "whatsapp" | "telegram" | "web";

export const users = pgTable("users", {
  id: id(),
  phone: text("phone").unique(),
  telegramChatId: text("telegram_chat_id").unique(),
  name: text("name"),
  lang: text("lang").$type<Lang>().notNull().default("en"),
  role: text("role").$type<Role>().notNull().default("owner"),
  voiceReplies: text("voice_replies").$type<"mirror" | "always" | "never">().notNull().default("mirror"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  pinHash: text("pin_hash"),
  lastChannel: text("last_channel").$type<Channel>(),
  lastInboundAt: timestamp("last_inbound_at", { withTimezone: true }),
  referralCode: text("referral_code").unique(),
  createdAt: createdAt(),
});

export const businesses = pgTable("businesses", {
  id: id(),
  ownerId: uuid("owner_id").references(() => users.id, { onDelete: "cascade" }).unique(),
  name: text("name").notNull(),
  gstin: text("gstin"),
  stateCode: text("state_code"),
  address: text("address"),
  isDemo: boolean("is_demo").notNull().default(false),
  plan: text("plan").$type<"free" | "plus">().notNull().default("free"),
  filingFrequency: text("filing_frequency").$type<FilingFrequency>().notNull().default("MONTHLY"),
  /** JanAI Café: the Owner's own PIN that an operator can never finish an action without. scrypt "salt:hash". */
  assistedPinHash: text("assisted_pin_hash"),
  assistedConsentAt: timestamp("assisted_consent_at", { withTimezone: true }),
  referredBy: uuid("referred_by").references(() => users.id, { onDelete: "set null" }),
  /** Compliance: the owner's answers (what kind of business, staff, food, TDS…). null = not set up yet. */
  complianceProfile: jsonb("compliance_profile").$type<Profile>(),
  /** Manual control: owner can pause automated compliance reminder messages anytime. */
  remindersPaused: boolean("reminders_paused").notNull().default(false),
  /** Compliance inbox: the code in hi+CODE@lekhaai.xyz, so forwarded mail finds this business. */
  inboxCode: text("inbox_code").unique(),
  createdAt: createdAt(),
});

export const accountantLinks = pgTable("accountant_links", {
  accountantId: uuid("accountant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  via: text("via").$type<"referral" | "owner_invite">().notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.accountantId, t.businessId] })]);

export const tokens = pgTable("tokens", {
  token: text("token").primaryKey(),
  kind: text("kind").$type<"web_login" | "accountant_link" | "transporter" | "web_session" | "janai_code">().notNull(),
  code: text("code"),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  refId: uuid("ref_id"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("tokens_code_idx").on(t.code)]);

export const conversations = pgTable("conversations", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  state: jsonb("state").$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  channel: text("channel").$type<Channel>().notNull(),
  direction: text("direction").$type<"in" | "out">().notNull(),
  body: jsonb("body").$type<Record<string, unknown>>().notNull(),
  createdAt: createdAt(),
}, (t) => [index("chat_user_idx").on(t.userId, t.createdAt)]);

/** Suppliers and buyers of a Business. Built only from what is printed on Bills or typed by a person. */
export const parties = pgTable("parties", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  gstin: text("gstin"),
  name: text("name").notNull(),
  address: text("address"),
  stateCode: text("state_code"),
  phone: text("phone"),
  source: text("source").$type<"bill" | "manual" | "demo">().notNull(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("parties_biz_gstin").on(t.businessId, t.gstin)]);

export type BillItem = {
  description: string;
  hsn?: string | null;
  qty?: number | null;
  unit?: string | null;
  ratePct?: number | null; // GST rate %
  taxablePaise: number;
};
export type BillIssue = { code: string; field?: string; severity: "warn" | "block"; params?: Record<string, string | number> };
export type BillStatus = "reading" | "needs_info" | "needs_confirm" | "confirmed" | "not_a_bill" | "failed";

export const bills = pgTable("bills", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"purchase" | "sale">(),
  status: text("status").$type<BillStatus>().notNull().default("reading"),
  partyId: uuid("party_id").references(() => parties.id, { onDelete: "set null" }),
  partyName: text("party_name"),
  partyGstin: text("party_gstin"),
  invoiceNo: text("invoice_no"),
  invoiceDate: date("invoice_date"),
  placeOfSupply: text("place_of_supply"),
  items: jsonb("items").$type<BillItem[]>().notNull().default([]),
  taxablePaise: paise("taxable_paise"),
  cgstPaise: paise("cgst_paise"),
  sgstPaise: paise("sgst_paise"),
  igstPaise: paise("igst_paise"),
  cessPaise: paise("cess_paise"),
  totalPaise: paise("total_paise"),
  period: text("period"), // YYYY-MM
  missing: jsonb("missing").$type<string[]>().notNull().default([]),
  issues: jsonb("issues").$type<BillIssue[]>().notNull().default([]),
  filePath: text("file_path"),
  fileMime: text("file_mime"),
  source: text("source").$type<"photo" | "pdf" | "voice" | "text" | "web" | "demo">().notNull(),
  extraction: jsonb("extraction").$type<Record<string, unknown>>(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  docType: text("doc_type").$type<DocType>(),
  /** IMS: purchase-side records only (invoices, credit/debit notes from suppliers). */
  imsStatus: text("ims_status").$type<ImsStatus>(),
  imsActedAt: timestamp("ims_acted_at", { withTimezone: true }),
  imsActedBy: uuid("ims_acted_by").references(() => users.id, { onDelete: "set null" }),
  /** Credit note accepted in IMS: how much credit the Owner declared they reverse. */
  reversalKind: text("reversal_kind").$type<ReversalKind>(),
  reversalPaise: paise("reversal_paise"),
  /** Rule 37: has the supplier been paid within 180 days of the invoice date? */
  paymentStatus: text("payment_status").$type<PaymentStatus>().notNull().default("UNPAID"),
  paidPaise: paise("paid_paise"),
  paymentDate: date("payment_date"),
  /** Last Rule 37 alert sent ("150", "170", "178", "overdue"), so each goes once. */
  paymentAlertStage: text("payment_alert_stage"),
  /** Owner's answer to "is this reverse charge?" (null = not asked / not answered). */
  reverseCharge: boolean("reverse_charge"),
  /** s.17(5): flagged items, the credit kept out, and a person's override (reason required). */
  blockedFlags: jsonb("blocked_flags").$type<BlockedHit[]>().notNull().default([]),
  blockedCreditPaise: paise("blocked_credit_paise"),
  blockedOverrideReason: text("blocked_override_reason"),
  blockedOverrideBy: uuid("blocked_override_by").references(() => users.id, { onDelete: "set null" }),
  blockedOverrideAt: timestamp("blocked_override_at", { withTimezone: true }),
  /** Gemini 768-dim embedding of the bill's text, for semantic bill search. */
  embedding: vector("embedding", { dimensions: 768 }),
  createdAt: createdAt(),
}, (t) => [
  index("bills_biz_period").on(t.businessId, t.period),
  index("bills_biz_ims").on(t.businessId, t.imsStatus),
  index("bills_embedding").using("hnsw", t.embedding.op("vector_cosine_ops")),
]);

export type FilingStatus = "filed" | "not_filed" | "not_checked";
export const creditChecks = pgTable("credit_checks", {
  billId: uuid("bill_id").primaryKey().references(() => bills.id, { onDelete: "cascade" }),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  status: text("status").$type<FilingStatus>().notNull().default("not_checked"),
  source: text("source").$type<"gstr2b" | "manual" | "demo" | "none">().notNull().default("none"),
  creditPaise: paise("credit_paise"),
  checkedAt: timestamp("checked_at", { withTimezone: true }),
  checkedBy: uuid("checked_by").references(() => users.id, { onDelete: "set null" }),
});

export const billDecisions = pgTable("bill_decisions", {
  billId: uuid("bill_id").primaryKey().references(() => bills.id, { onDelete: "cascade" }),
  recommendation: text("recommendation").$type<"accept" | "reject" | "wait">().notNull(),
  reasonCode: text("reason_code").notNull(),
  decision: text("decision").$type<"accept" | "reject" | "wait">(),
  decidedBy: uuid("decided_by").references(() => users.id, { onDelete: "set null" }),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
});

export const supplierReminders = pgTable("supplier_reminders", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  billId: uuid("bill_id").notNull().references(() => bills.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  status: text("status").$type<"draft" | "approved">().notNull().default("draft"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  createdAt: createdAt(),
});

/** blocked: base document older than 180 days. delivered: owner says goods arrived (stops alerts). */
export type EwayStatus = "draft" | "awaiting_vehicle" | "ready" | "generated" | "cancelled" | "blocked" | "delivered";
export const ewayBills = pgTable("eway_bills", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  billId: uuid("bill_id").notNull().references(() => bills.id, { onDelete: "cascade" }).unique(),
  status: text("status").$type<EwayStatus>().notNull().default("draft"),
  fromPin: text("from_pin"),
  toPin: text("to_pin"),
  distanceKm: integer("distance_km"),
  vehicleNo: text("vehicle_no"),
  transporterName: text("transporter_name"),
  /** Over-dimensional cargo: 1 day per 20 km. */
  odc: boolean("odc").notNull().default(false),
  interState: boolean("inter_state"),
  /** Goods sent to a job worker: inter-state needs an e-way bill at any value. */
  jobWork: boolean("job_work").notNull().default(false),
  /** Validity runs from when Part-B (vehicle) is first entered. */
  partBAt: timestamp("part_b_at", { withTimezone: true }),
  extensionCount: integer("extension_count").notNull().default(0),
  /** Last alert stage sent (e.g. "extend_now", "life_warn"), so each alert goes once. */
  alertStage: text("alert_stage"),
  simRef: text("sim_ref"),
  generatedAt: timestamp("generated_at", { withTimezone: true }),
  validUntil: timestamp("valid_until", { withTimezone: true }),
  expiryAlertedAt: timestamp("expiry_alerted_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export type ReturnStatus = "draft" | "approved" | "filed";
export const gstReturns = pgTable("gst_returns", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  period: text("period").notNull(),
  status: text("status").$type<ReturnStatus>().notNull().default("draft"),
  data: jsonb("data").$type<Record<string, unknown>>().notNull(),
  approvedBy: uuid("approved_by").references(() => users.id, { onDelete: "set null" }),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  objectionUntil: timestamp("objection_until", { withTimezone: true }),
  simRef: text("sim_ref"),
  filedAt: timestamp("filed_at", { withTimezone: true }),
  /** GSTR-1 can be filed on its own (by the 11th). After that, sales fixes go through GSTR-1A. */
  gstr1FiledAt: timestamp("gstr1_filed_at", { withTimezone: true }),
  gstr1Ref: text("gstr1_ref"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("returns_biz_period").on(t.businessId, t.period)]);

export type NoticeStatus = "open" | "draft_ready" | "ca_approved" | "replied";
export const notices = pgTable("notices", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  filePath: text("file_path"),
  summary: jsonb("summary").$type<Record<string, unknown>>().notNull(),
  noticeType: text("notice_type").$type<NoticeType>(),
  refNo: text("ref_no"),
  period: text("period"),
  issuedOn: date("issued_on"),
  gapPaise: paise("gap_paise"),
  explanations: jsonb("explanations").$type<Explanation[]>().notNull().default([]),
  explainedPaise: paise("explained_paise"),
  drc03Paise: paise("drc03_paise"),
  status: text("status").$type<NoticeStatus>().notNull().default("open"),
  /** Draft Part B / ASMT-11 reply. Goes out only after the accountant signs off. */
  reply: jsonb("reply").$type<Record<string, unknown>>(),
  approvedBy: uuid("approved_by").references(() => users.id, { onDelete: "set null" }),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  simRef: text("sim_ref"),
  /** Last countdown alert sent ("d3", "d1", "overdue"). */
  alertStage: text("alert_stage"),
  createdAt: createdAt(),
}, (t) => [index("notices_biz").on(t.businessId, t.status)]);

/** GST questions Lekha was not sure about, passed to the business's accountant to answer. */
export const questions = pgTable("questions", {
  id: id(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  status: text("status").$type<"open" | "answered">().notNull().default("open"),
  answer: text("answer"),
  answeredBy: uuid("answered_by").references(() => users.id, { onDelete: "set null" }),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("questions_biz").on(t.businessId, t.status)]);

export const gstr2bUploads = pgTable("gstr2b_uploads", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  period: text("period"),
  entries: integer("entries").notNull(),
  matched: integer("matched").notNull(),
  createdAt: createdAt(),
});

export const gstRules = pgTable("gst_rules", {
  id: id(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  sourceName: text("source_name").notNull(),
  sourceUrl: text("source_url").notNull(),
  effectiveFrom: date("effective_from").notNull(),
  effectiveTo: date("effective_to"),
  embedding: vector("embedding", { dimensions: 768 }),
});

export const agentRuns = pgTable("agent_runs", {
  id: id(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  agent: text("agent").notNull(),
  provider: text("provider").$type<"lyzr" | "gemini" | "openai" | "code">().notNull(),
  ok: boolean("ok").notNull(),
  ms: integer("ms").notNull(),
  summary: text("summary"),
  createdAt: createdAt(),
}, (t) => [index("agent_runs_biz").on(t.businessId, t.createdAt)]);

export type AuditRole = Role | "transporter" | "system";
export type VerificationMethod = "none" | "session" | "chat" | "pin" | "owner_pin" | "signed_link" | "otp";
/**
 * Append-only: a database trigger (src/db/guards.sql) blocks UPDATE, DELETE and TRUNCATE. The only exception is
 * a person's legal erasure of their own data, done through eraseWithAudit() in src/db/index.ts.
 */
export const auditLog = pgTable("audit_log", {
  id: id(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  actorRole: text("actor_role").$type<AuditRole>().notNull().default("system"),
  verificationMethod: text("verification_method").$type<VerificationMethod>().notNull().default("none"),
  /** JanAI Café: the Owner the operator acted for, and when the Owner's PIN was checked. */
  onBehalfOf: uuid("on_behalf_of").references(() => users.id, { onDelete: "set null" }),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  action: text("action").notNull(),
  meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: createdAt(),
}, (t) => [index("audit_biz").on(t.businessId, t.createdAt)]);

export const commissions = pgTable("commissions", {
  id: id(),
  accountantId: uuid("accountant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"activation" | "plan_share">().notNull(),
  period: text("period"),
  amountPaise: paise("amount_paise"),
  status: text("status").$type<"earned" | "pending" | "paid">().notNull().default("earned"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("commission_once").on(t.accountantId, t.businessId, t.kind, t.period)]);

export const payoutRequests = pgTable("payout_requests", {
  id: id(),
  accountantId: uuid("accountant_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amountPaise: paise("amount_paise"),
  status: text("status").$type<"requested" | "paid">().notNull().default("requested"),
  simRef: text("sim_ref"),
  createdAt: createdAt(),
});

export const subscriptions = pgTable("subscriptions", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  plan: text("plan").$type<"plus">().notNull(),
  pricePaise: paise("price_paise"),
  period: text("period").notNull(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("sub_biz_period").on(t.businessId, t.period)]);

/** Real supplier filings, parsed from a GSTR-2B JSON the Owner or Accountant downloaded from the GST portal. */
export const gstr2bEntries = pgTable("gstr2b_entries", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  uploadId: uuid("upload_id").notNull().references(() => gstr2bUploads.id, { onDelete: "cascade" }),
  period: text("period").notNull(),
  supplierGstin: text("supplier_gstin").notNull(),
  supplierName: text("supplier_name"),
  invoiceNo: text("invoice_no").notNull(),
  invoiceDate: date("invoice_date"),
  taxablePaise: paise("taxable_paise"),
  taxPaise: paise("tax_paise"),
}, (t) => [index("g2b_lookup").on(t.businessId, t.supplierGstin)]);

/** Messages waiting to be delivered; retried by the scheduler, then moved to another channel. */
export const outbox = pgTable("outbox", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  channel: text("channel").$type<Channel>().notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>[]>().notNull(),
  attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error"),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const processedMessages = pgTable("processed_messages", {
  id: text("id").primaryKey(),
  createdAt: createdAt(),
});

/** Demo-only switches shared by every server instance (e.g. "portal_fail": how many upcoming mock-portal calls fail). */
export const demoFlags = pgTable("demo_flags", {
  key: text("key").primaryKey(),
  value: integer("value").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Evaluation runs (pnpm eval): one row per suite per run, shown on /evals and /judges. */
export const evalRuns = pgTable("eval_runs", {
  id: id(),
  runId: text("run_id").notNull(),
  suite: text("suite").notNull(),
  status: text("status").$type<"pass" | "fail" | "skipped">().notNull(),
  mode: text("mode").$type<"offline" | "ai">().notNull(),
  summary: jsonb("summary").$type<Record<string, unknown>>().notNull(),
  cases: jsonb("cases").$type<Record<string, unknown>[]>().notNull().default([]),
  createdAt: createdAt(),
}, (t) => [index("eval_runs_suite").on(t.suite, t.createdAt)]);

// ── Compliance ──────────────────────────────────────────────────────────────

/** Email addresses a business forwards mail from. Forwarded mail is matched to the business by these. */
export const businessEmails = pgTable("business_emails", {
  email: text("email").primaryKey(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
}, (t) => [index("business_emails_biz").on(t.businessId)]);

export type TaskStatus = "open" | "done" | "not_needed";
/**
 * One thing a business must file, pay or renew, with its due date. Built from the compliance library
 * (src/compliance/library.ts) for the business's profile, from a licence's expiry, or from a mail that set a deadline
 * (code "MAIL", with its own title).
 */
export const complianceTasks = pgTable("compliance_tasks", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  /** Which period it is for: "2026-11", "Q:2026-12", "FY:2026", "H:2026-09", "LIC:<licence id>", "MAIL:<mail id>". */
  periodKey: text("period_key").notNull(),
  dueDate: date("due_date").notNull(),
  /** Only for tasks that are not in the library (from a mail). */
  title: text("title"),
  status: text("status").$type<TaskStatus>().notNull().default("open"),
  doneAt: timestamp("done_at", { withTimezone: true }),
  doneBy: uuid("done_by").references(() => users.id, { onDelete: "set null" }),
  /** How we know it is done: a person said so, a mail proved it, or the return was filed in Lekha. */
  doneVia: text("done_via").$type<"person" | "mail" | "lekha">(),
  emailId: uuid("email_id"),
  /** Last reminder sent ("d7", "d1", "overdue"), so each goes once. */
  alertStage: text("alert_stage"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("tasks_once").on(t.businessId, t.code, t.periodKey), index("tasks_due").on(t.businessId, t.status, t.dueDate)]);

export const licences = pgTable("licences", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  kind: text("kind").$type<LicenceKind>().notNull(),
  number: text("number"),
  validUntil: date("valid_until"),
  source: text("source").$type<"person" | "mail" | "demo">().notNull().default("person"),
  emailId: uuid("email_id"),
  createdAt: createdAt(),
}, (t) => [index("licences_biz").on(t.businessId)]);

export type MailStatus = "new" | "done" | "skipped" | "unmatched" | "failed";
export type MailSummary = {
  title: string; what: string; steps: string[]; lang: Lang;
  category: string; kind: string; urgency: "act_now" | "soon" | "info";
  supplierBill?: boolean;
};
export type MailAttachment = { name: string; mime: string; size: number; path?: string | null };
/**
 * Mail forwarded to the compliance inbox (hi@lekhaai.xyz). Mail that is not about compliance keeps only its sender
 * and subject; its body and attachments are never stored. Mail that matches no business is never read by the AI.
 */
export const inboundEmails = pgTable("inbound_emails", {
  id: id(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  messageId: text("message_id").notNull().unique(),
  fromAddr: text("from_addr"),
  fromName: text("from_name"),
  subject: text("subject"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  routedBy: text("routed_by").$type<"code" | "email" | "manual" | "demo">(),
  status: text("status").$type<MailStatus>().notNull().default("new"),
  relevant: boolean("relevant"),
  summary: jsonb("summary").$type<MailSummary>(),
  dueDate: date("due_date"),
  amountPaise: bigint("amount_paise", { mode: "number" }),
  refNo: text("ref_no"),
  /** Kept only while waiting to be read, and afterwards only for mail about compliance. */
  bodyText: text("body_text"),
  attachments: jsonb("attachments").$type<MailAttachment[]>().notNull().default([]),
  taskId: uuid("task_id"),
  attempts: integer("attempts").notNull().default(0),
  error: text("error"),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("mail_biz").on(t.businessId, t.receivedAt), index("mail_status").on(t.status)]);
