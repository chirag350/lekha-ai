import { describe, it, expect } from "vitest";
import { plan, LIBRARY, type CalCtx } from "@/compliance/library";
import { parseProfile, type Profile } from "@/compliance/profile";
import { routeMail, plusCode, isOtp, isBulkMarketing, looksCompliance, isOfficial, htmlToText, gmailConfirmation, newInboxCode } from "@/compliance/mail";
import { reminderStage } from "@/compliance/reminders";
import en from "@/i18n/messages/web.en.json";
import hi from "@/i18n/messages/web.hi.json";
import kn from "@/i18n/messages/web.kn.json";

const base: Profile = { entity: "proprietor", staff: "0", gst: "regular", food: "none", turnover: "upto_2cr", tds: false, trade: false, factory: false };
const ctx = (p: Partial<Profile> = {}, extra: Partial<CalCtx> = {}): CalCtx => ({ p: { ...base, ...p }, state: "29", freq: "MONTHLY", ...extra });
const codes = (c: CalCtx) => plan(c, "2026-12-06", "2027-12-31").map((e) => e.item.code);
const dues = (c: CalCtx, code: string, from = "2026-12-06", to = "2027-12-31") => plan(c, from, to).find((e) => e.item.code === code)?.dues ?? [];

describe("compliance library", () => {
  it("a small proprietor with no staff gets GST, income tax and the Karnataka business PT", () => {
    const c = codes(ctx());
    expect(c).toEqual(expect.arrayContaining(["GST_GSTR1", "GST_GSTR3B", "IT_ADVANCE", "IT_ITR", "PT_KA_ENROL", "LIC_SHOPS"]));
    expect(c).not.toContain("PF");
    expect(c).not.toContain("ESI");
    expect(c).not.toContain("PAY_WAGES");
    expect(c).not.toContain("GST_GSTR9"); // optional up to ₹2 crore
    expect(c).not.toContain("ROC_AOC4");
  });

  it("staff thresholds: ESI from 10, PF from 20, wages and PT from 1", () => {
    expect(codes(ctx({ staff: "1_9" }))).toEqual(expect.arrayContaining(["PAY_WAGES", "PT_KA", "LABOUR_LETTERS"]));
    expect(codes(ctx({ staff: "1_9" }))).not.toContain("ESI");
    expect(codes(ctx({ staff: "10_19" }))).toContain("ESI");
    expect(codes(ctx({ staff: "10_19" }))).not.toContain("PF");
    expect(codes(ctx({ staff: "20_plus" }))).toEqual(expect.arrayContaining(["PF", "ESI"]));
  });

  it("outside Karnataka: no Karnataka PT, a no-date reminder to check the State's PT instead", () => {
    const c = ctx({ staff: "1_9" }, { state: "27" });
    expect(codes(c)).not.toContain("PT_KA");
    expect(codes(c)).toContain("PT_OTHER");
    expect(dues(c, "PT_OTHER")).toEqual([]);
  });

  it("PF and ESI are due on the 15th of the next month", () => {
    const d = dues(ctx({ staff: "20_plus" }), "PF", "2026-12-01", "2027-01-31");
    expect(d).toEqual([{ key: "2026-11", due: "2026-12-15" }, { key: "2026-12", due: "2027-01-15" }]);
  });

  it("TDS: paid by the 7th, March by 30 April; statements on 31 Jul / 31 Oct / 31 Jan / 31 May", () => {
    const c = ctx({ tds: true });
    const pay = dues(c, "TDS_PAY", "2027-03-01", "2027-05-31");
    expect(pay).toContainEqual({ key: "2027-02", due: "2027-03-07" });
    expect(pay).toContainEqual({ key: "2027-03", due: "2027-04-30" });
    expect(pay.find((x) => x.key === "2027-03")?.due).not.toBe("2027-04-07");
    const ret = dues(c, "TDS_RETURN", "2026-12-01", "2027-12-31").map((x) => [x.key, x.due]);
    expect(ret).toEqual([["Q:2026-12", "2027-01-31"], ["Q:2027-03", "2027-05-31"], ["Q:2027-06", "2027-07-31"], ["Q:2027-09", "2027-10-31"]]);
  });

  it("ITR: 31 August without audit, 31 October with audit or for a company", () => {
    expect(dues(ctx(), "IT_ITR")).toEqual([{ key: "FY:2026", due: "2027-08-31" }]);
    expect(dues(ctx({ turnover: "above_10cr" }), "IT_ITR")).toEqual([{ key: "FY:2026", due: "2027-10-31" }]);
    expect(dues(ctx({ entity: "company" }), "IT_ITR")).toEqual([{ key: "FY:2026", due: "2027-10-31" }]);
    expect(codes(ctx({ turnover: "above_10cr" }))).toContain("IT_AUDIT");
  });

  it("advance tax instalments on 15 Mar / Jun / Sep / Dec", () => {
    expect(dues(ctx(), "IT_ADVANCE", "2026-12-01", "2027-06-30").map((x) => x.due)).toEqual(["2026-12-15", "2027-03-15", "2027-06-15"]);
  });

  it("GST: monthly 11th / 20th; QRMP on the 13th and 22nd (Karnataka) or 24th, PMT-06 on the 25th", () => {
    expect(dues(ctx(), "GST_GSTR3B", "2026-12-01", "2026-12-31")).toEqual([{ key: "2026-11", due: "2026-12-20" }]);
    expect(dues(ctx(), "GST_GSTR1", "2026-12-01", "2026-12-31")).toEqual([{ key: "2026-11", due: "2026-12-11" }]);
    const q = ctx({}, { freq: "QRMP" });
    expect(dues(q, "GST_GSTR3B", "2027-01-01", "2027-01-31")).toEqual([{ key: "2026-12", due: "2027-01-22" }]);
    expect(dues(ctx({}, { freq: "QRMP", state: "09" }), "GST_GSTR3B", "2027-01-01", "2027-01-31")).toEqual([{ key: "2026-12", due: "2027-01-24" }]);
    expect(dues(q, "GST_PMT06", "2026-11-01", "2026-12-31").map((x) => x.due)).toEqual(["2026-11-25", "2026-12-25"]);
    expect(codes(q)).toContain("GST_PMT06");
  });

  it("composition dealers get CMP-08 and GSTR-4, not GSTR-1/3B", () => {
    const c = ctx({ gst: "composition" });
    expect(codes(c)).toEqual(expect.arrayContaining(["GST_CMP08", "GST_GSTR4"]));
    expect(codes(c)).not.toContain("GST_GSTR3B");
    expect(dues(c, "GST_CMP08", "2027-01-01", "2027-04-30").map((x) => x.due)).toEqual(["2027-01-18", "2027-04-18"]);
  });

  it("no GST registration: no GST items at all", () => {
    expect(codes(ctx({ gst: "none" })).filter((c) => c.startsWith("GST_"))).toEqual([]);
  });

  it("GSTR-9 above ₹2 crore, GSTR-9C above ₹5 crore, both by 31 December", () => {
    expect(codes(ctx({ turnover: "2cr_5cr" }))).toContain("GST_GSTR9");
    expect(codes(ctx({ turnover: "2cr_5cr" }))).not.toContain("GST_GSTR9C");
    expect(dues(ctx({ turnover: "5cr_10cr" }), "GST_GSTR9C", "2026-12-01", "2027-01-31")).toEqual([{ key: "FY:2025", due: "2026-12-31" }]);
  });

  it("FSSAI annual fee applies to all FSSAI holders; Form D-1 only applies to licensed manufacturers/repackers/importers, by 31 May", () => {
    expect(codes(ctx({ food: "registration" }))).toContain("FSSAI_ANNUAL_FEE");
    expect(codes(ctx({ food: "registration" }))).not.toContain("FSSAI_D1");
    expect(codes(ctx({ food: "state" }))).toContain("FSSAI_ANNUAL_FEE");
    expect(codes(ctx({ food: "state" }))).not.toContain("FSSAI_D1");
    expect(dues(ctx({ food: "state", foodManufacturer: true }), "FSSAI_D1")).toEqual([{ key: "FY:2026", due: "2027-05-31" }]);
  });

  it("company: DPT-3, AGM, ADT-1, AOC-4, MGT-7 and half-yearly MSME-1; LLP: Form 11 and Form 8", () => {
    const c = ctx({ entity: "company" });
    expect(dues(c, "ROC_AOC4")).toEqual([{ key: "FY:2026", due: "2027-10-29" }]);
    expect(dues(c, "ROC_MSME1").map((x) => x.due)).toEqual(["2027-04-30", "2027-10-31"]);
    expect(codes(c)).toContain("ROC_DIR3KYC");
    const l = ctx({ entity: "llp" });
    expect(codes(l)).toEqual(expect.arrayContaining(["LLP_FORM11", "LLP_FORM8"]));
    expect(codes(l)).not.toContain("ROC_AOC4");
  });

  it("every item has a source, and its text in English, Hindi and Kannada", () => {
    for (const lib of [en, hi, kn] as unknown as { cmp_lib: Record<string, { t: string; w: string; p: string }>; cmp: Record<string, string> }[]) {
      for (const item of LIBRARY) {
        expect(item.source.url).toMatch(/^https:\/\//);
        expect(lib.cmp_lib[item.code]?.t, item.code).toBeTruthy();
        expect(lib.cmp_lib[item.code]?.w, item.code).toBeTruthy();
        expect(lib.cmp_lib[item.code]?.p, item.code).toBeTruthy();
      }
    }
  });

  it("every 'why' an item can give has text", () => {
    const profiles: Profile[] = [base, { ...base, staff: "20_plus", entity: "company", turnover: "above_10cr", food: "central", tds: true, trade: true, factory: true },
      { ...base, gst: "composition", entity: "llp" }, { ...base, staff: "1_9" }];
    for (const p of profiles) for (const st of ["29", "27"]) for (const freq of ["MONTHLY", "QRMP"] as const) {
      for (const e of plan({ p, state: st, freq }, "2026-12-01", "2027-12-31")) expect((en as unknown as { cmp: Record<string, string> }).cmp[`why_${e.why}`], e.why).toBeTruthy();
    }
  });

  it("due-date keys are unique per item, and dates are real calendar dates", () => {
    const c = ctx({ staff: "20_plus", entity: "company", turnover: "above_10cr", food: "central", tds: true, trade: true }, { freq: "QRMP" });
    for (const e of plan(c, "2026-10-01", "2028-01-31")) {
      const keys = e.dues.map((d) => d.key);
      expect(new Set(keys).size, e.item.code).toBe(keys.length);
      for (const d of e.dues) expect(new Date(`${d.due}T00:00:00Z`).toISOString().slice(0, 10), `${e.item.code} ${d.due}`).toBe(d.due);
    }
  });
});

describe("compliance profile", () => {
  it("parses a complete form and refuses a partial one", () => {
    expect(parseProfile({ entity: "llp", staff: "1_9", gst: "regular", food: "none", turnover: "upto_2cr", tds: "on" }))
      .toEqual({ entity: "llp", staff: "1_9", gst: "regular", food: "none", turnover: "upto_2cr", tds: true, trade: false, factory: false, foodManufacturer: false });
    expect(parseProfile({ entity: "llp", staff: "1_9", gst: "regular", food: "state", turnover: "upto_2cr", foodManufacturer: "on" })?.foodManufacturer).toBe(true);
    expect(parseProfile({ entity: "llp", staff: "1_9" })).toBeNull();
    expect(parseProfile({ entity: "trust", staff: "1_9", gst: "regular", food: "none", turnover: "upto_2cr" })).toBeNull();
  });
});

describe("reminders", () => {
  it("a week before, the day before, and once when just overdue", () => {
    expect(reminderStage("2026-12-20", "2026-12-06")).toBeNull();
    expect(reminderStage("2026-12-13", "2026-12-06")).toBe("d7");
    expect(reminderStage("2026-12-07", "2026-12-06")).toBe("d1");
    expect(reminderStage("2026-12-06", "2026-12-06")).toBe("d1");
    expect(reminderStage("2026-12-04", "2026-12-06")).toBe("overdue");
    expect(reminderStage("2026-11-20", "2026-12-06")).toBeNull(); // old misses don't flood a new user
  });
});

describe("compliance inbox: routing", () => {
  const inbox = "hi@lekhaai.xyz";
  const known = (s: string[]) => (e: string) => s.includes(e);

  it("a plus address finds the business, whatever the case", () => {
    expect(plusCode(["HI+Ab12Cd@LekhaAI.xyz"], inbox)).toBe("ab12cd");
    expect(plusCode(["other+ab12cd@lekhaai.xyz"], inbox)).toBeNull();
    expect(routeMail({ from: ["noreply@gst.gov.in"], to: ["owner@shop.in"], cc: [], extra: ["hi+ab12cd@lekhaai.xyz"] }, inbox, known([])))
      .toEqual({ by: "code", code: "ab12cd" });
  });

  it("a mail forwarded by hand is matched by its sender", () => {
    expect(routeMail({ from: ["Ravi <Owner@Shop.in>"], to: [inbox], cc: [], extra: [] }, inbox, known(["owner@shop.in"])))
      .toEqual({ by: "email", email: "owner@shop.in" });
  });

  it("an automatic forward keeps the government sender: matched by the business's own address in To / X-Forwarded-For", () => {
    expect(routeMail({ from: ["noreply@epfindia.gov.in"], to: ["accounts@shop.in"], cc: [], extra: [inbox] }, inbox, known(["accounts@shop.in"])))
      .toEqual({ by: "email", email: "accounts@shop.in" });
    expect(routeMail({ from: ["noreply@epfindia.gov.in"], to: ["undisclosed-recipients:;"], cc: [], extra: ["accounts@shop.in hi@lekhaai.xyz"] }, inbox, known(["accounts@shop.in"])))
      .toEqual({ by: "email", email: "accounts@shop.in" });
  });

  it("unknown senders match nothing, and our own domain never counts", () => {
    expect(routeMail({ from: ["spam@example.com"], to: [inbox], cc: [], extra: [] }, inbox, known(["owner@shop.in"]))).toBeNull();
    expect(routeMail({ from: ["x@lekhaai.xyz"], to: [inbox], cc: [], extra: [] }, inbox, known(["x@lekhaai.xyz"]))).toBeNull();
  });

  it("Gmail's forwarding confirmation is matched by the Gmail address that asked", () => {
    const g = gmailConfirmation("Gmail Team <forwarding-noreply@google.com>", "(#123456789) Gmail Forwarding Confirmation - Receive Mail from ravi.shop@gmail.com",
      "ravi.shop@gmail.com has requested to automatically forward mail to your email address hi@lekhaai.xyz. Confirmation code: 123456789");
    expect(g).toEqual({ email: "ravi.shop@gmail.com", code: "123456789" });
    expect(gmailConfirmation("someone@gmail.com", "(#1) hello from a@b.co", "")).toBeNull();
  });
});

describe("compliance inbox: filters", () => {
  it("OTP and login-code mails are recognised (never kept, never sent to the AI)", () => {
    expect(isOtp("Your OTP for GST portal", "")).toBe(true);
    expect(isOtp("Login alert", "Your one-time password is 482913. Do not share.")).toBe(true);
    expect(isOtp("GSTR-3B filed for October 2026", "ARN AA2910260123456 was generated.")).toBe(false);
  });

  it("official senders and tax words mark a mail to read closely", () => {
    expect(isOfficial("EPFO <noreply@epfindia.gov.in>")).toBe(true);
    expect(isOfficial("donotreply@gst.gov.in")).toBe(true);
    expect(isOfficial("offers@bigbazaar.com")).toBe(false);
    expect(looksCompliance("a@b.com", "Notice under section 61 (ASMT-10)", "")).toBe(true);
    expect(looksCompliance("deals@shop.com", "50% off this weekend", "Buy now")).toBe(false);
  });

  it("HTML mail becomes readable text", () => {
    expect(htmlToText("<html><head><style>p{}</style></head><body><p>Dear&nbsp;Taxpayer,</p><p>Your <b>GSTR-1</b> is due.</p><script>x()</script></body></html>"))
      .toBe("Dear Taxpayer,\nYour GSTR-1 is due.");
  });

  it("bulk promotional newsletters without compliance signals are dropped before AI", () => {
    expect(isBulkMarketing("deals@shop.com", "Weekend Sale!", "Click to unsubscribe from this newsletter", false)).toBe(true);
    expect(isBulkMarketing("updates@vendor.in", "Monthly digest", "Read more", true)).toBe(true);
    expect(isBulkMarketing("donotreply@gst.gov.in", "Notice", "Manage preferences", true)).toBe(false);
    expect(isBulkMarketing("ca@firm.in", "GSTR-3B reminder", "Unsubscribe here", true)).toBe(false);
  });

  it("inbox codes have 6 characters with no look-alikes", () => {
    const c = newInboxCode();
    expect(c).toMatch(/^[a-hjkmnp-z2-9]{6}$/);
  });
});
