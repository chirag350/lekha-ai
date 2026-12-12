/**
 * Compliance inbox: which business a forwarded mail belongs to, and the cheap checks done before any AI reads it.
 * Pure code, tested in tests/compliance.test.ts.
 */

export type MailHeaders = {
  from: string[];
  to: string[];
  cc: string[];
  /** Delivered-To, X-Original-To, X-Forwarded-To, X-Forwarded-For, Resent-From, Envelope-To, Return-Path … */
  extra: string[];
};

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
export const emailsIn = (s: string | null | undefined) => [...(s ?? "").matchAll(EMAIL)].map((m) => m[0].toLowerCase());
export const normEmail = (s: string) => s.trim().toLowerCase();
export const validEmail = (s: string) => /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s.trim());

/** The code in a plus address of our inbox: hi+AB12CD@lekhaai.xyz → "ab12cd". */
export function plusCode(addresses: string[], inbox: string): string | null {
  const [local, domain] = normEmail(inbox).split("@");
  for (const a of addresses) {
    const m = a.match(/^([^+@]+)\+([a-z0-9]{4,16})@(.+)$/i);
    if (m && m[1].toLowerCase() === local && m[3].toLowerCase() === domain) return m[2].toLowerCase();
  }
  return null;
}

export type Route = { by: "code"; code: string } | { by: "email"; email: string } | null;

/**
 * 1. A plus address (hi+CODE@…) anywhere in the recipients → that business.
 * 2. Otherwise an address the business registered: the person who forwarded it by hand is the sender (From), and an
 *    automatic forward keeps the original sender in From but the business's own address in To / Cc / X-Forwarded-For.
 * The inbox's own address and our domain never count.
 */
export function routeMail(h: MailHeaders, inbox: string, known: (email: string) => boolean): Route {
  const all = [...h.to, ...h.cc, ...h.extra].flatMap(emailsIn);
  const code = plusCode(all, inbox);
  if (code) return { by: "code", code };
  const domain = normEmail(inbox).split("@")[1];
  const ordered = [...h.from.flatMap(emailsIn), ...all].filter((e) => !e.endsWith(`@${domain}`));
  for (const e of ordered) if (known(e)) return { by: "email", email: e };
  return null;
}

/** Government and regulator senders: their mail is always read, attachments included. */
const OFFICIAL = [
  /\.gov\.in$/, /\.nic\.in$/, /(^|\.)gst\.gov\.in$/, /(^|\.)gstn\.org\.in$/, /(^|\.)incometax\.gov\.in$/, /(^|\.)epfindia\.gov\.in$/,
  /(^|\.)esic\.gov\.in$/, /(^|\.)esic\.nic\.in$/, /(^|\.)fssai\.gov\.in$/, /(^|\.)mca\.gov\.in$/, /(^|\.)dgft\.gov\.in$/, /(^|\.)tdscpc\.gov\.in$/,
  /(^|\.)nsdl\.co\.in$/, /(^|\.)protean-tinpan\.com$/, /(^|\.)ewaybillgst\.gov\.in$/, /(^|\.)einvoice\d*\.gst\.gov\.in$/, /(^|\.)rbi\.org\.in$/,
];
export const isOfficial = (from: string) => {
  const d = emailsIn(from)[0]?.split("@")[1] ?? "";
  return OFFICIAL.some((r) => r.test(d));
};

const KEYWORDS = /\b(gst|gstr|gstin|itc|e-?way|e-?invoice|notice|scn|show cause|demand|drc-?0\d|asmt|reg-?\d\d|tds|tcs|tan|form 1[3-4]\d|26as|itr|income.?tax|advance tax|challan|epf|epfo|ecr|uan|esi|esic|professional tax|fssai|foscos|licen[cs]e|renewal|roc|mca|aoc-?4|mgt-?7|dir-?3|llp|udyam|msme|iec|dgft|audit|penalty|late fee|due date|compliance|invoice|bill|tax)\b/i;
/** A mail worth reading closely (attachments too). Everything else is still checked, but only from its text. */
export const looksCompliance = (from: string, subject: string, text: string) =>
  isOfficial(from) || KEYWORDS.test(subject) || KEYWORDS.test(text.slice(0, 2000));

/** One-time passwords and login codes: never kept and never sent to the AI. */
export const isOtp = (subject: string, text: string) =>
  /\b(otp|one[- ]time password|verification code|login code|security code|passcode)\b/i.test(subject) ||
  /\b(otp|one[- ]time password|verification code)\b[^.\n]{0,60}\b\d{4,8}\b/i.test(text.slice(0, 1500));

/** Bulk marketing and promotional mail without compliance markers: dropped before AI processing. */
export const isBulkMarketing = (from: string, subject: string, text: string, hasUnsubscribeHeader = false) =>
  !isOfficial(from) &&
  !looksCompliance(from, subject, text) &&
  (hasUnsubscribeHeader || /\b(unsubscribe|manage preferences|view in browser|promotional offer|flash sale|limited[- ]time offer|newsletter)\b/i.test(text.slice(0, 2000)));

/** Text of an HTML mail, good enough for reading (no scripts, styles or tags). */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** A short code for a business's plus address: 6 characters, no look-alikes. */
export function newInboxCode(rand: (n: number) => number = (n) => Math.floor(Math.random() * n)) {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 6 }, () => a[rand(a.length)]).join("");
}

/**
 * Gmail asks the forwarding address to confirm before it forwards anything. That mail comes from Google, to the
 * inbox, so it would match no business: it is matched by the Gmail address that asked, and its code is shown.
 */
export function gmailConfirmation(from: string, subject: string, text: string): { email: string; code: string | null } | null {
  if (!/forwarding-noreply@google\.com/i.test(from)) return null;
  const email = subject.match(/from\s+([^\s]+@[^\s]+)/i)?.[1] ?? text.match(/([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\s+has requested/i)?.[1];
  if (!email) return null;
  const code = subject.match(/\(#(\d{6,12})\)/)?.[1] ?? text.match(/confirmation code:\s*(\d{6,12})/i)?.[1] ?? null;
  return { email: normEmail(email), code };
}
