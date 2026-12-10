/**
 * Deck 3: 6-Slide High-Energy Main Stage Pitch (for 3–5 minute auditorium rounds).
 * Huge typography, big UI visuals, single takeaway per slide.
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
  pres.title = "Lekha.ai — 3-Minute Stage Pitch";
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  registerStandardMasters(pres);

  // SLIDE 1 — BOLD HOOK + HERO UI
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("30s Hook: 6.3 Cr MSMEs manage 8+ tax and licensing deadlines in paper bags & WhatsApp chats. Lekha turns any photo, voice note, or tax email into checked compliance — while you hold the PIN.");
    s.addShape("roundRect", { x: 0.58, y: 0.48, w: 0.5, h: 0.5, fill: { color: P.mark }, rectRadius: 0.1, line: { type: "none" } });
    s.addImage({ data: await iconImg("LuHighlighter", P.ink), x: 0.7, y: 0.6, w: 0.26, h: 0.26 });
    s.addText("Lekha.ai", { x: 1.2, y: 0.5, w: 2.0, h: 0.44, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 24, bold: true, color: P.white, valign: "middle" });
    addPill(s, { x: 3.3, y: 0.54, w: 3.1, h: 0.36, text: "PS 3.1 · TEAM WRAPCHIKTECH", fill: P.band2, color: P.mark, fontSize: 10, border: P.lineDark });

    s.addText(
      [
        { text: "One AI Clerk.", options: { color: P.white, breakLine: true } },
        { text: "Zero Missed Deadlines.", options: { color: P.mark } },
      ],
      { x: 0.58, y: 1.32, w: 6.1, h: 2.05, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 38, bold: true }
    );
    s.addText(
      "GST, Income Tax, TDS, PF/ESI, FSSAI & licences — run inside Telegram, WhatsApp & web, in EN / HI / KN voice, with 100% owner manual control.",
      { x: 0.58, y: 3.55, w: 5.8, h: 1.1, isTextBox: true, margin: 0, fontSize: 16, color: P.mutedLight }
    );
    addCard(s, { x: 0.58, y: 5.05, w: 5.8, h: 1.35, fill: P.mark, border: null, radius: 0.16 });
    s.addText(
      "₹0 Free to Start  ·  ₹399/mo Owner Plus  ·  ₹99–149/client CA Partner",
      { x: 0.78, y: 5.15, w: 5.4, h: 1.15, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 17, bold: true, color: P.ink }
    );

    addScreenMockup(s, { x: 6.68, y: 0.85, w: 6.08, shotName: "owner_home", urlLabel: "lekhaai.vercel.app/app · live command desk", caption: "Live Shop Owner Workspace", darkFrame: true });
  }

  // SLIDE 2 — THE COST IN ONE MINUTE (HUGE NUMBERS ONLY)
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("35s Problem: Don't read small text — hit them with 3 brutal rupee realities from our Vijaya Precision Works gauntlet.");
    addHeader(s, { kicker: "THE PAIN FOR 6.3 CRORE MSMEs", title: "One month of compliance blindness costs ₹2.34 Lakh+" });

    const big3 = [
      { n: "₹54,000", t: "Silent Tax Credit Loss", d: "Supplier fails to file GSTR-1 -> buyer loses cash credit with zero warning.", col: P.risk, bg: P.riskSoft },
      { n: "₹1,80,000", t: "Highway Detention (s.129)", d: "190-day delivery challan or missed 8-hour e-way window triggers 200% penalty.", col: P.amber, bg: P.amberSoft },
      { n: "₹100–200/d", t: "Daily Non-GST Penalties", d: "Uncapped late fees across FSSAI D1, ROC AOC-4, TDS Forms 138/140 & PF/ESI.", col: P.blue, bg: P.blueSoft },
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
    s.addText("Owners lose 15–20 hours/month and 8–12% yearly profit while critical TRACES / EPFO / FSSAI emails sit unread.", {
      x: 0.8, y: 5.9, w: 11.73, h: 0.78, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 14, bold: true, color: P.mark,
    });
  }

  // SLIDE 3 — LIVE PRODUCT PROOF (TWO BIG RETINA SCREENS SIDE-BY-SIDE)
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("45s Demo: Show how Compliance Beyond GST and Credit Guard stop those exact losses cleanly inside role-tailored UIs.");
    addHeader(s, { kicker: "LIVE IN PRODUCTION", title: "Tracks every deadline & saves ₹54,000 ITC — in two clear views" });

    addScreenMockup(s, { x: 0.58, y: 1.32, w: 5.95, shotName: "owner_compliance", urlLabel: "lekhaai.vercel.app/app/compliance", caption: "8+ Legal Areas · Color Badges · Custom Tasks & Pause Alerts" });
    addScreenMockup(s, { x: 6.8, y: 1.32, w: 5.95, shotName: "owner_credit", urlLabel: "lekhaai.vercel.app/app/credit", caption: "GSTR-2B Credit Vault · Supplier Chase Drafts on Owner OK" });

    addCard(s, { x: 0.58, y: 5.66, w: 12.17, h: 1.12, fill: P.markSoft, border: P.mark, radius: 0.14 });
    s.addText("Plus Dedicated Workspaces: Deep-Navy Accountant Console (/ca) · Assisted JanAI Café Kiosk (/janai) · Forwarded hi@lekhaai.xyz Mail Inbox.", {
      x: 0.8, y: 5.74, w: 11.73, h: 0.96, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 13.5, bold: true, color: P.ink,
    });
  }

  // SLIDE 4 — WHY LEKHA IS DIFFERENT & DOESN'T HALLUCINATE
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("40s Tech Moat: 10 Lyzr agents + deterministic TypeScript maths + FSSAI portal routing + 4-digit PIN manual gate.");
    addHeader(s, { kicker: "ENGINEERING & TRUST MOAT", title: "10 AI agents · Zero AI arithmetic · 100% owner manual control", dark: true });

    const pillars = [
      { t: "Dual-Pass Cross-Check", d: "Reader & Verifier inspect every bill separately. If faded fields disagree, Lekha asks the owner cleanly — or edit inline on /app/bills/[id].", col: P.mark },
      { t: "Smart Domain Escalation", d: "48 dated GST & FSSAI laws. Tax Qs route to CA; FSSAI, Shops Act, Fire & PF Qs link direct to FoSCoS / NSWS — never 'ask your accountant'.", col: P.safeSoft },
      { t: "hi@ Inbox Privacy & Security", d: "Reads forwarded tax/licence mail, closes matching due dates, drops OTPs immediately & deletes marketing mail right after classification.", col: P.blueSoft },
      { t: "Deterministic Maths + PIN", d: "TypeScript computes every rupee & due date. Returns, supplier texts & s.17(5) overrides require explicit confirmation & 4-digit PIN.", col: P.amberSoft },
    ];
    pillars.forEach((p, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const px = 0.58 + col * 6.24, py = 1.32 + row * 2.68;
      addCard(s, { x: px, y: py, w: 5.93, h: 2.42, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
      s.addText(p.t, { x: px + 0.28, y: py + 0.24, w: 5.37, h: 0.44, isTextBox: true, margin: 0, fontSize: 18, bold: true, color: p.col });
      s.addText(p.d, { x: px + 0.28, y: py + 0.82, w: 5.37, h: 1.35, isTextBox: true, margin: 0, fontSize: 13.5, color: P.white });
    });
  }

  // SLIDE 5 — BUSINESS FLYWHEEL + VERIFIED SCORES
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("35s Business & Proof: ~85% margin on ₹399 Owner Plus + CA referral loop (₹200 bonus + 20% 12m share) + verified evals.");
    addHeader(s, { kicker: "BUSINESS & VALIDATION", title: "~85% SaaS margin · CA referral flywheel · Verified 6/6 & 30/30" });

    // Left: Native Hours Saved Chart
    addCard(s, { x: 0.58, y: 1.3, w: 6.2, h: 3.45, fill: P.white, border: P.line, radius: 0.16 });
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Hours / month", labels: ["With Lekha.ai", "Accountant only", "Manual / Bag"], values: [5, 15, 20] }],
      {
        x: 0.74, y: 1.4, w: 5.88, h: 3.25, barDir: "bar", showTitle: true,
        title: "Owner compliance hours every month", titleFontFace: "+mn-lt", titleFontSize: 13, titleColor: P.ink,
        showLegend: false, showValue: true, dataLabelPosition: "outEnd", dataLabelColor: P.ink, dataLabelFontSize: 12,
        chartColors: [P.safe, P.amber, P.risk], catAxisLabelColor: P.ink, catAxisLabelFontSize: 11, valAxisMaxVal: 24,
        valGridLine: { color: P.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    // Right: Pricing & Flywheel Box
    addCard(s, { x: 7.02, y: 1.3, w: 5.73, h: 3.45, fill: P.band, border: null, radius: 0.16 });
    s.addText("Profitable Distribution Across 6.3 Cr MSMEs", { x: 7.28, y: 1.52, w: 5.2, h: 0.38, isTextBox: true, margin: 0, fontSize: 16, bold: true, color: P.mark });
    s.addText(
      [
        "Starter Owner ₹0 Free  ->  Owner Plus ₹399/mo (₹299 yearly)",
        "Target AI + Infra serve cost: ~₹60 / business / mo (~85% gross margin)",
        "Accountant Partner ₹99–149/client + ₹200 activation + 20% 12-mo share",
        "Every CA onboarding 25 clients becomes a self-funding growth engine",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 9 } })),
      { x: 7.28, y: 2.04, w: 5.2, h: 2.45, isTextBox: true, margin: 0, fontSize: 12.2, color: P.white }
    );

    // Bottom 4 Giant Eval Pills
    const scores = [
      ["6 / 6", "Gauntlet traps caught", P.safe],
      ["30 / 30", "Live rule Qs & traps", P.blue],
      ["100% · 12s", "Bill sample OCR p95", P.amber],
      ["113 + 9", "Unit & Playwright E2E", P.ink],
    ];
    scores.forEach(([v, l, c], i) => {
      const sx = 0.58 + i * 3.09;
      addCard(s, { x: sx, y: 5.0, w: 2.91, h: 1.75, fill: P.white, border: P.line, radius: 0.16 });
      s.addText(v, { x: sx + 0.16, y: 5.22, w: 2.59, h: 0.65, isTextBox: true, margin: 0, align: "center", fontFace: "Cambria", fontSize: 28, bold: true, color: c });
      s.addText(l, { x: sx + 0.16, y: 5.95, w: 2.59, h: 0.52, isTextBox: true, margin: 0, align: "center", fontSize: 12, bold: true, color: P.ink2 });
    });
  }

  // SLIDE 6 — GIANT STAGE SCAN QR & LIVE DEMO DOORS
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Final 15s Close: Leave the giant QR code on the projector during Q&A so every judge can scan /try immediately!");
    addHeader(s, { kicker: "TEST ON YOUR PHONE RIGHT NOW", title: "Scan to try Lekha.ai — real AI, honest SIMULATED portal", dark: true });

    addCard(s, { x: 0.58, y: 1.4, w: 7.2, h: 2.75, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
    s.addText("Quick Judge Links", { x: 0.86, y: 1.62, w: 6.6, h: 0.36, isTextBox: true, margin: 0, fontSize: 17, bold: true, color: P.mark });
    s.addText(
      [
        "/try — Live Web Chat + Telegram Bot (ask an FSSAI/GST Q or upload bill)",
        "/demo?as=gauntlet — Vijaya Precision Works (custom tasks + inline bill edit)",
        "/demo?as=accountant — Navy CA Console, DRC-01C triage & /ca/evals",
        "/demo?as=janai — Assisted Kiosk (PIN 2468)   ·   /story — Sarvam Voice Story",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 7 } })),
      { x: 0.86, y: 2.1, w: 6.6, h: 1.85, isTextBox: true, margin: 0, fontSize: 12.2, color: P.white }
    );

    addCard(s, { x: 0.58, y: 4.38, w: 7.2, h: 2.38, fill: P.darkCard, border: P.safe, radius: 0.16 });
    s.addText("Real vs Simulated Honesty Contract", { x: 0.86, y: 4.58, w: 6.6, h: 0.36, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.mark });
    s.addText(
      "REAL: Dual-pass bill OCR, 8+ legal schedules, hi@ compliance inbox, GSTR-2B matching, Tally & Scrutiny ZIPs, Telegram & web PIN audit log.\n\nSIMULATED & LABELLED: Mock GST Portal (e-way & filing ARN) & WhatsApp Cloud API (built, awaiting Meta).",
      { x: 0.86, y: 5.04, w: 6.6, h: 1.5, isTextBox: true, margin: 0, fontSize: 12, color: P.mutedLight }
    );

    addCard(s, { x: 8.1, y: 1.4, w: 4.65, h: 5.36, fill: P.white, border: null, radius: 0.22 });
    addCard(s, { x: 8.1, y: 1.4, w: 4.65, h: 0.72, fill: P.mark, border: null, radius: 0.22 });
    s.addText("Scan to Try Live", { x: 8.25, y: 1.44, w: 4.35, h: 0.64, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 20, bold: true, color: P.ink });
    s.addImage({ data: await qrImg("https://lekhaai.vercel.app/try"), x: 8.9, y: 2.34, w: 3.05, h: 3.05 });
    s.addText("lekhaai.vercel.app/try", { x: 8.25, y: 5.56, w: 4.35, h: 0.36, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 14, bold: true, color: P.blue });
    s.addText("Team wrapchiktech · PS 3.1", { x: 8.25, y: 6.08, w: 4.35, h: 0.32, isTextBox: true, margin: 0, align: "center", fontSize: 12, color: P.ink3 });
  }

  await saveThemed(pres, HIGHLIGHTER_THEME, "03_StageDemo_QuickPitch_6Slides.pptx");
}

main().catch((e) => { console.error(e); process.exit(1); });
