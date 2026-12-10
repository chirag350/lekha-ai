/**
 * Deck 3: 6-Slide High-Energy Main Stage Pitch (for 3–5 minute auditorium rounds).
 * Synced with Finale Architecture: 7 Lyzr Agents + Deterministic TypeScript Engine,
 * All-MSME direct focus, ₹20,000 FSSAI field case, Free ₹0 / Pro ₹400/mo (₹350/mo yearly) unlimited bills,
 * Demo PIN 2468, and verified 8/8 published eval scorecard.
 */
import {
  pptxgen, HIGHLIGHTER_THEME, H_PAL as P,
  iconImg, qrImg, addCard, addPill, addScreenMockup, addHeader, registerStandardMasters, saveThemed,
} from "./shared.mjs";

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.title = "Lekha.ai — Finale Stage Pitch";
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  registerStandardMasters(pres);

  // SLIDE 1 — BOLD HOOK + HERO UI
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("30s Hook: 6.3 Cr MSMEs manage 8+ tax and licensing deadlines in paper bags & emails. Lekha turns any bill photo, voice note, vendor PDF, or tax email into deterministic compliance while you hold the PIN.");
    s.addShape("roundRect", { x: 0.58, y: 0.48, w: 0.5, h: 0.5, fill: { color: P.mark }, rectRadius: 0.1, line: { type: "none" } });
    s.addImage({ data: await iconImg("LuHighlighter", P.ink), x: 0.7, y: 0.6, w: 0.26, h: 0.26 });
    s.addText("Lekha.ai", { x: 1.2, y: 0.5, w: 2.0, h: 0.44, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 24, bold: true, color: P.white, valign: "middle" });
    addPill(s, { x: 3.3, y: 0.54, w: 3.1, h: 0.36, text: "PS 3.1 · TEAM WRAPCHIKTECH", fill: P.band2, color: P.mark, fontSize: 10, border: P.lineDark });

    s.addText(
      [
        { text: "All Your MSME Compliance.", options: { color: P.white, breakLine: true } },
        { text: "One Calm Monthly Rhythm.", options: { color: P.mark } },
      ],
      { x: 0.58, y: 1.32, w: 6.1, h: 2.05, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 38, bold: true }
    );
    s.addText(
      "GST (2026 IMS), FSSAI, Income Tax, TDS/TRACES, ESI/PF, licences & MSME 43B(h) — Telegram, Web & hi@lekhaai.xyz in EN / HI / KN voice, with 100% owner PIN control.",
      { x: 0.58, y: 3.55, w: 5.8, h: 1.1, isTextBox: true, margin: 0, fontSize: 16, color: P.mutedLight }
    );
    addCard(s, { x: 0.58, y: 5.05, w: 5.8, h: 1.35, fill: P.mark, border: null, radius: 0.16 });
    s.addText(
      "Free Plan ₹0/mo (10 bills)  ·  Lekha Pro ₹400/mo Unlimited (₹350/mo yearly)",
      { x: 0.78, y: 5.15, w: 5.4, h: 1.15, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 16.5, bold: true, color: P.ink }
    );

    addScreenMockup(s, { x: 6.68, y: 0.85, w: 6.08, shotName: "owner_home", urlLabel: "lekhaai.xyz/app · Live Owner Command Desk", caption: "Direct-to-MSME Workspace · PIN 2468", darkFrame: true });
  }

  // SLIDE 2 — THE COST IN ONE MINUTE
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("35s Problem: Lead with real field interviews (campus canteen operator hit by a ₹20,000 FSSAI penalty) plus VPW's ₹54,000 supplier freeze & ₹1,80,000 e-way risk.");
    addHeader(s, { kicker: "THE PAIN · REAL FIELD CASE + COMPLIANCE TRAPS", title: "One missed date costs ₹20,000 to ₹2,57,825+" });

    const big3 = [
      { n: "₹20,000", t: "Real FSSAI Field Penalty", d: "Campus canteen operator skipped annual filing assuming ₹0 turnover needed nothing → compounded late fine.", col: P.blue, bg: P.blueSoft },
      { n: "₹54,000", t: "Frozen Supplier GST Credit", d: "Supplier fails to file GSTR-1 on time; 2026 IMS & blocked s.17(5) food bills freeze working capital silently.", col: P.risk, bg: P.riskSoft },
      { n: "₹1,80,000", t: "Highway Detention (s.129)", d: "Dispatching a >180-day challan or missing the 8-hour Part-B window triggers a 200% penalty.", col: P.amber, bg: P.amberSoft },
    ];
    big3.forEach((b, i) => {
      const bx = 0.58 + i * 4.14;
      addCard(s, { x: bx, y: 1.45, w: 3.9, h: 4.15, fill: P.white, border: P.line, radius: 0.18 });
      addCard(s, { x: bx + 0.24, y: 1.72, w: 3.42, h: 1.15, fill: b.bg, border: null, radius: 0.14 });
      s.addText(b.n, { x: bx + 0.34, y: 1.76, w: 3.22, h: 1.07, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 34, bold: true, color: b.col });
      s.addText(b.t, { x: bx + 0.24, y: 3.12, w: 3.42, h: 0.5, isTextBox: true, margin: 0, fontSize: 17, bold: true, color: P.ink });
      s.addText(b.d, { x: bx + 0.24, y: 3.72, w: 3.42, h: 1.6, isTextBox: true, margin: 0, fontSize: 13.5, color: P.ink2 });
    });

    addCard(s, { x: 0.58, y: 5.84, w: 12.17, h: 0.9, fill: P.band, border: null, radius: 0.14 });
    s.addText("Plus daily ₹100–200 late fees on TRACES TDS, ESI/PF, MSME 43B(h) 45-day limits & April 2026 FoSCoS annual fees buried in email.", {
      x: 0.8, y: 5.9, w: 11.73, h: 0.78, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 13.8, bold: true, color: P.mark,
    });
  }

  // SLIDE 3 — LIVE PRODUCT PROOF
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("45s Demo: Show reconciled Vijaya numbers (₹8,31,200 sales, ₹52,524 safe ITC, ₹97,092 payable), 2026 IMS Inbox, Annapoorna Canteen FSSAI protection, and hi@ forwarding.");
    addHeader(s, { kicker: "LIVE IN PRODUCTION", title: "All-MSME calendar, 2026 IMS & exact rupee reconciliation" });

    addScreenMockup(s, { x: 0.58, y: 1.32, w: 5.95, shotName: "owner_compliance", urlLabel: "lekhaai.xyz/app/compliance", caption: "FSSAI D-1, ESI (12-staff exact), 43B(h) & Custom Tasks" });
    addScreenMockup(s, { x: 6.8, y: 1.32, w: 5.95, shotName: "owner_credit", urlLabel: "lekhaai.xyz/app/credit", caption: "2026 IMS Inbox (Accept/Reject/Pending) · ₹52,524 Safe ITC" });

    addCard(s, { x: 0.58, y: 5.66, w: 12.17, h: 1.12, fill: P.markSoft, border: P.mark, radius: 0.14 });
    s.addText("Direct-to-MSME Workspaces: Machine Shop (/demo?as=owner) · Canteen FSSAI (/demo?as=canteen) · JanAI Kiosk (/janai) · 1-Click Tally/Excel/JSON CA Pack.", {
      x: 0.8, y: 5.74, w: 11.73, h: 0.96, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 13.2, bold: true, color: P.ink,
    });
  }

  // SLIDE 4 — ARCHITECTURE SPLIT
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("40s Tech Moat: 7 active Lyzr agents handle language/OCR/emails/rules; 3 pure wrappers retired into deterministic TypeScript so LLMs never misquote rupees.");
    addHeader(s, { kicker: "ENGINEERING & TRUST MOAT · /JUDGES", title: "7 Lyzr AI agents · Zero AI arithmetic · 100% owner control", dark: true });

    const pillars = [
      { t: "7 Lyzr Agents + Deterministic Engine", d: "Router, Reader & Verifier (images), Text-Sale Intake, Rules RAG, Notice Triage & Inbox. Credit Guard, Truck Shield & Returns run in pure tested TypeScript.", col: P.mark },
      { t: "6/6 Trap Refusal + CA Fallback", d: "Rules cite GST, Apr 2026 FSSAI, ESI, TDS & 43B(h) directly; out-of-library questions return sure: false and recommend consulting a qualified CA.", col: P.safeSoft },
      { t: "hi@ Bills + Notices Inbox", d: "Forward vendor PDFs to extract straight into Bills (via dual-pass OCR), AND forward TRACES/EPFO/FoSCoS notices to schedule deadlines.", col: P.blueSoft },
      { t: "Clean Auto-Save + ASP/GSP Auth Clarity", d: "Clean bills auto-save with Edit/Undo; returns & sends wait for Demo PIN 2468. Production GSTN uses ASP-over-GSP + mandatory GSTN MFA/OTP/EVC.", col: P.amberSoft },
    ];
    pillars.forEach((p, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const px = 0.58 + col * 6.24, py = 1.32 + row * 2.68;
      addCard(s, { x: px, y: py, w: 5.93, h: 2.42, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
      s.addText(p.t, { x: px + 0.28, y: py + 0.24, w: 5.37, h: 0.44, isTextBox: true, margin: 0, fontSize: 17.5, bold: true, color: p.col });
      s.addText(p.d, { x: px + 0.28, y: py + 0.82, w: 5.37, h: 1.35, isTextBox: true, margin: 0, fontSize: 13.2, color: P.white });
    });
  }

  // SLIDE 5 — DIRECT PRICING & PUBLISHED EVAL SCORECARD
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("35s Business & Proof: Direct MSME pricing (Free ₹0, Pro ₹400/mo or ₹350/mo yearly strictly unlimited) + 100% live 8/8 eval scorecard.");
    addHeader(s, { kicker: "DIRECT PRICING & PUBLISHED EVALS", title: "Free ₹0 · Pro ₹400/mo Unlimited · 8/8 Eval Suites Green" });

    addCard(s, { x: 0.58, y: 1.3, w: 6.2, h: 3.45, fill: P.white, border: P.line, radius: 0.16 });
    s.addText("VPW Demo Reconciliation (Checked by Vitest)", { x: 0.84, y: 1.5, w: 5.7, h: 0.4, isTextBox: true, margin: 0, fontSize: 15.5, bold: true, color: P.ink });
    s.addText(
      [
        "9 November Sales Taxable: ₹8,31,200 (₹1,49,616 Output GST)",
        "Eligible Safe ITC: ₹52,524 (excludes ₹3,825 s.17(5) lunch & ₹1,728 faded bill)",
        "Waiting / At-Risk ITC: ₹54,000 (Hosur Castings unfiled in GSTR-2B)",
        "Net Tax Payable: ₹97,092 (verified to the exact rupee + 1-click CA Pack)",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 9 } })),
      { x: 0.84, y: 2.02, w: 5.7, h: 2.5, isTextBox: true, margin: 0, fontSize: 12.2, color: P.ink2 }
    );

    addCard(s, { x: 7.02, y: 1.3, w: 5.73, h: 3.45, fill: P.band, border: null, radius: 0.16 });
    s.addText("Direct-to-MSME Pricing (Zero Fair-Use Caps)", { x: 7.28, y: 1.52, w: 5.2, h: 0.38, isTextBox: true, margin: 0, fontSize: 16, bold: true, color: P.mark });
    s.addText(
      [
        "Free Plan — ₹0/mo: Up to 10 bills/mo, compliance calendar, reminders & Q&A",
        "Lekha Pro — ₹400/mo (or ₹350/mo billed yearly, ₹4,200/yr): Strictly unlimited bills",
        "Includes EN/HI/KN voice, hi@ bills + notices, 2026 IMS & 1-click CA Pack",
        "DPDP privacy pledge: bills & emails never train external AI models",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 9 } })),
      { x: 7.28, y: 2.04, w: 5.2, h: 2.45, isTextBox: true, margin: 0, fontSize: 12.2, color: P.white }
    );

    const scores = [
      ["100% · 4.5s", "50-bill OCR (9.3s p95)", P.safe],
      ["30/30 · 6/6", "Rules & trap refusal", P.blue],
      ["10/10 · 6/6", "Notice drafts & gauntlet", P.amber],
      ["116 / 116", "Vitest invariants green", P.ink],
    ];
    scores.forEach(([v, l, c], i) => {
      const sx = 0.58 + i * 3.09;
      addCard(s, { x: sx, y: 5.0, w: 2.91, h: 1.75, fill: P.white, border: P.line, radius: 0.16 });
      s.addText(v, { x: sx + 0.16, y: 5.22, w: 2.59, h: 0.65, isTextBox: true, margin: 0, align: "center", fontFace: "Cambria", fontSize: 26, bold: true, color: c });
      s.addText(l, { x: sx + 0.16, y: 5.95, w: 2.59, h: 0.52, isTextBox: true, margin: 0, align: "center", fontSize: 12, bold: true, color: P.ink2 });
    });
  }

  // SLIDE 6 — JUDGE EXPRESS DOORS
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Final 15s Close: Invite judges to inspect /judges, /evals, /story (90s Judge Express card), or /demo?as=owner & /demo?as=canteen with PIN 2468.");
    addHeader(s, { kicker: "TEST LIVE RIGHT NOW · PIN 2468", title: "Scan to try Lekha.ai — honest simulations clearly labelled", dark: true });

    addCard(s, { x: 0.58, y: 1.4, w: 7.2, h: 2.75, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
    s.addText("Judge Express Links", { x: 0.86, y: 1.62, w: 6.6, h: 0.36, isTextBox: true, margin: 0, fontSize: 17, bold: true, color: P.mark });
    s.addText(
      [
        "/judges & /evals — 7 Lyzr split, ASP-over-GSP roadmap & 8/8 scorecard",
        "/demo?as=owner — Vijaya Machine Shop (9 sales, 2026 IMS, PIN 2468)",
        "/demo?as=canteen — Annapoorna Canteen (₹20k FSSAI prevention, ESI)",
        "/story — 90s Judge Express + pre-recorded Bulbul v4 audio · /janai — Kiosk",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 7 } })),
      { x: 0.86, y: 2.1, w: 6.6, h: 1.85, isTextBox: true, margin: 0, fontSize: 12, color: P.white }
    );

    addCard(s, { x: 0.58, y: 4.38, w: 7.2, h: 2.38, fill: P.darkCard, border: P.safe, radius: 0.16 });
    s.addText("Honest Real vs Simulated Scope", { x: 0.86, y: 4.58, w: 6.6, h: 0.36, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.mark });
    s.addText(
      "REAL: 7 Lyzr agents, deterministic tax/compliance code, hi@ bill & mail triage, 2026 IMS inbox, Tally XML/XLSX/JSON ZIP & PIN audit log.\n\nSIMULATED & LABELLED: Mock GST Portal (filing & e-way ARN) & WhatsApp Cloud API (built, scoped compliance bot awaiting Meta verification).",
      { x: 0.86, y: 5.04, w: 6.6, h: 1.5, isTextBox: true, margin: 0, fontSize: 11.8, color: P.mutedLight }
    );

    addCard(s, { x: 8.1, y: 1.4, w: 4.65, h: 5.36, fill: P.white, border: null, radius: 0.22 });
    addCard(s, { x: 8.1, y: 1.4, w: 4.65, h: 0.72, fill: P.mark, border: null, radius: 0.22 });
    s.addText("For Judges & Live App", { x: 8.25, y: 1.44, w: 4.35, h: 0.64, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 20, bold: true, color: P.ink });
    s.addImage({ data: await qrImg("https://lekhaai.xyz/judges"), x: 8.9, y: 2.34, w: 3.05, h: 3.05 });
    s.addText("lekhaai.xyz/judges", { x: 8.25, y: 5.56, w: 4.35, h: 0.36, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 14, bold: true, color: P.blue });
    s.addText("Team wrapchiktech · PS 3.1", { x: 8.25, y: 6.08, w: 4.35, h: 0.32, isTextBox: true, margin: 0, align: "center", fontSize: 12, color: P.ink3 });
  }

  await saveThemed(pres, HIGHLIGHTER_THEME, "03_StageDemo_QuickPitch_6Slides.pptx");
}

main().catch((e) => { console.error(e); process.exit(1); });
