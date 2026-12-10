/**
 * Deck 2: Flagship 12-Slide National Hackathon Master Pitch
 * Designed with senior-winner discipline:
 *   - Diverse visual composition per slide (no repetitive card grids)
 *   - Giant typographic anchor stats
 *   - Clean UI Spotlights with real Retina screenshots
 *   - Before/After FSSAI Bug-Fix Chat Proof
 *   - Native Competitive Matrix table + TAM/SAM/SOM + Margin & Hours Charts
 */
import path from "path";
import {
  pptxgen, HIGHLIGHTER_THEME, H_PAL as P,
  iconImg, qrImg, addCard, addIconBadge, addPill, addScreenMockup, addHeader, registerStandardMasters, saveThemed,
} from "./shared.mjs";

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.title = "Lekha.ai — National Finals Master Pitch";
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  registerStandardMasters(pres);

  // =========================================================================
  // SLIDE 1 — DARK CINEMA COVER WITH REAL UI PREVIEWS
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Open strong: 6.3 crore Indian MSMEs juggle 8+ compliance laws with daily penalties. Lekha.ai turns photos, voice notes, and forwarded mail into checked deadlines, tax credit protection, and PIN-approved filings.");

    s.addShape("roundRect", { x: 0.58, y: 0.44, w: 0.44, h: 0.44, fill: { color: P.mark }, rectRadius: 0.1, line: { type: "none" } });
    s.addImage({ data: await iconImg("LuHighlighter", P.ink), x: 0.68, y: 0.54, w: 0.24, h: 0.24 });
    s.addText("Lekha.ai", { x: 1.12, y: 0.46, w: 1.5, h: 0.4, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 21, bold: true, color: P.white, valign: "middle" });
    addPill(s, { x: 2.7, y: 0.49, w: 3.85, h: 0.34, text: "TECH4BHARAT GAVS 2026 · PS 3.1", fill: P.band2, color: P.mark, fontSize: 9.2, border: P.lineDark });

    s.addText(
      [
        { text: "Send any bill or tax mail.", options: { color: P.white, breakLine: true } },
        { text: "Stay compliant on time.", options: { color: P.mark } },
      ],
      { x: 0.58, y: 1.24, w: 6.0, h: 1.55, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 33, bold: true }
    );

    s.addText(
      "AI compliance & tax clerk for Indian MSMEs across Telegram, WhatsApp & Web — covering GST, Income Tax, TDS, PF/ESI, FSSAI & licences with full owner manual control.",
      { x: 0.58, y: 2.86, w: 5.85, h: 0.95, isTextBox: true, margin: 0, fontSize: 13.8, color: P.mutedLight }
    );

    addCard(s, { x: 0.58, y: 4.02, w: 5.85, h: 0.98, fill: P.mark, border: null, radius: 0.14 });
    s.addText(
      [
        { text: "10 Lyzr Agents · Sarvam EN/HI/KN Voice · Zero Guessing\n", options: { bold: true, fontSize: 12.8, color: P.ink, breakLine: true } },
        { text: "Owners edit bills, add custom tasks, or pause alerts anytime. 4-digit PIN gate.", options: { fontSize: 11.2, color: P.ink2 } },
      ],
      { x: 0.78, y: 4.12, w: 5.45, h: 0.78, isTextBox: true, margin: 0, valign: "middle" }
    );

    const meta = [
      ["Team · Category", "wrapchiktech · Agentic AI"],
      ["Theme & Reg ID", "03 · 6adc947bd16afa53d622cf0b"],
      ["Pricing Tiers", "Free ₹0 · Plus ₹399/mo · CA ₹99"],
      ["Live Access", "lekhaai.vercel.app/try"],
    ];
    meta.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const mx = 0.58 + col * 2.98, my = 5.26 + row * 0.76;
      addCard(s, { x: mx, y: my, w: 2.86, h: 0.64, fill: P.darkCard, border: P.lineDark, radius: 0.1 });
      s.addText(k, { x: mx + 0.14, y: my + 0.08, w: 2.58, h: 0.18, isTextBox: true, margin: 0, fontSize: 9, color: "9AA19B" });
      s.addText(v, { x: mx + 0.14, y: my + 0.29, w: 2.58, h: 0.24, isTextBox: true, margin: 0, fontSize: 10.4, bold: true, color: P.white });
    });

    addScreenMockup(s, { x: 6.72, y: 0.5, w: 5.95, shotName: "landing_hero", urlLabel: "lekhaai.vercel.app · live hero", darkFrame: true });
    addScreenMockup(s, { x: 7.45, y: 4.04, w: 4.85, shotName: "owner_home", urlLabel: "lekhaai.vercel.app/app · owner command desk", darkFrame: true });
  }

  // =========================================================================
  // SLIDE 2 — ASYMMETRIC GIANT ANCHOR STAT + CLEAN NUMBERED FAILURE TIMELINE
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Avoid card grid clutter: anchor on ONE shocking reality from our demo shop Vijaya Precision Works — over ₹2.34L in credit, highway exposure, and compounding statutory penalties in a single month.");
    addHeader(s, { kicker: "THE PROBLEM · BEYOND GST", title: "Compliance blindness costs a shop more than an accountant" });

    // Left Hero Anchor Block (38% width)
    addCard(s, { x: 0.58, y: 1.28, w: 4.35, h: 5.48, fill: P.band, border: null, radius: 0.18 });
    s.addText("REAL MONTHLY EXPOSURE", { x: 0.88, y: 1.56, w: 3.75, h: 0.28, isTextBox: true, margin: 0, fontSize: 10, bold: true, charSpacing: 1.2, color: P.mark });
    s.addText("₹2,34,000+", { x: 0.88, y: 1.92, w: 3.75, h: 0.78, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 42, bold: true, color: P.mark });
    s.addText("at risk in one Peenya machine shop across a single November cycle.", { x: 0.88, y: 2.74, w: 3.75, h: 0.65, isTextBox: true, margin: 0, fontSize: 13.5, color: P.white });
    s.addShape("line", { x: 0.88, y: 3.56, w: 3.75, h: 0, line: { color: P.lineDark, width: 1 } });

    const kpis = [
      ["15–20 hrs / mo", "Owner time buried in compliance chasing"],
      ["8–12% profit", "Eroded yearly by preventable fines & lost ITC"],
      ["₹100–200 / day", "Uncapped FSSAI D1, ROC AOC-4 & TDS late fees"],
      ["2,00,000 / yr", "GST mismatch notices catching shops off-guard"],
    ];
    kpis.forEach(([k, d], i) => {
      const ky = 3.76 + i * 0.72;
      s.addText(k, { x: 0.88, y: ky, w: 3.75, h: 0.28, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: P.mark });
      s.addText(d, { x: 0.88, y: ky + 0.28, w: 3.75, h: 0.3, isTextBox: true, margin: 0, fontSize: 10.5, color: P.mutedLight });
    });

    // Right Clean Numbered List (no heavy boxes — architectural hairlines!)
    const rows = [
      ["1", "Supplier defaults lock cash (₹54,000)", "Under IMS & GSTR-2B, if Hosur Castings files late, the buyer loses input tax credit with zero warning.", P.risk],
      ["2", "Highway e-way traps (₹1,80,000 s.129 fine)", "A 190-day challan or missed 8-hour Part-B window triggers 200% road detention penalties.", P.risk],
      ["3", "Faded bills & blocked s.17(5) credit (₹3,825)", "Guessing unreadable bill numbers or claiming catering credits triggers DRC-01B/C notices.", P.amber],
      ["4", "8+ non-GST regimes sit outside billing apps", "Advance Tax, TDS Forms 138/140, PF/ESI, State PT, 4 Labour Codes, FSSAI D1, ROC & local licences.", P.blue],
      ["5", "Critical government emails buried in Gmail", "TRACES short-payment notices & KSPCB consent expiries wait unread until penalty notices arrive.", P.ink],
    ];
    for (let i = 0; i < rows.length; i++) {
      const [n, t, d, col] = rows[i];
      const ry = 1.32 + i * 1.1;
      s.addShape("ellipse", { x: 5.25, y: ry + 0.08, w: 0.44, h: 0.44, fill: { color: col }, line: { type: "none" } });
      s.addText(n, { x: 5.25, y: ry + 0.08, w: 0.44, h: 0.44, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 12, bold: true, color: P.white });
      s.addText(t, { x: 5.84, y: ry + 0.02, w: 6.9, h: 0.3, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: P.ink });
      s.addText(d, { x: 5.84, y: ry + 0.34, w: 6.9, h: 0.56, isTextBox: true, margin: 0, fontSize: 11.2, color: P.ink2 });
      if (i < rows.length - 1) {
        s.addShape("line", { x: 5.84, y: ry + 0.98, w: 6.9, h: 0, line: { color: P.line, width: 0.9 } });
      }
    }
  }

  // =========================================================================
  // SLIDE 3 — BEFORE vs AFTER PARADIGM SHIFT (Clean Comparison Split)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Contrast the old month-end scramble against Lekha's continuous, manual-control workflow.");
    addHeader(s, { kicker: "THE SHIFT", title: "Software waits for owners. Lekha works from chaos — and asks." });

    // Left Column: Legacy Billing Apps
    addCard(s, { x: 0.58, y: 1.28, w: 5.85, h: 5.48, fill: P.white, border: P.line, radius: 0.16 });
    addCard(s, { x: 0.58, y: 1.28, w: 5.85, h: 0.66, fill: P.riskSoft, border: null, radius: 0.16 });
    s.addText("Legacy Way (Bags, WhatsApp Chats & Tally)", { x: 0.82, y: 1.32, w: 5.37, h: 0.58, isTextBox: true, margin: 0, valign: "middle", fontSize: 14.5, bold: true, color: P.risk });

    const xIcon = await iconImg("LuCircleX", P.risk);
    const oldPts = [
      ["Owners hoard crumbled paper until the 18th", "Missing numbers and s.17(5) traps surface only days before GST deadlines."],
      ["Desktop software requires manual typing", "Micro-shopkeepers never enter purchase line items consistently across languages."],
      ["Zero tracking outside GST", "FSSAI D1, PF/ESI, PT, Advance Tax & pollution renewals fall through the cracks."],
      ["Generic chatbots hallucinate or pass the buck", "Ask a niche FSSAI licensing question and get told 'ask your accountant'."],
    ];
    oldPts.forEach(([t, d], i) => {
      const py = 2.15 + i * 1.12;
      s.addImage({ data: xIcon, x: 0.84, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 1.24, y: py, w: 4.95, h: 0.28, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: P.ink });
      s.addText(d, { x: 1.24, y: py + 0.3, w: 4.95, h: 0.62, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink2 });
    });

    // Right Column: Lekha.ai Way
    addCard(s, { x: 6.9, y: 1.28, w: 5.85, h: 5.48, fill: P.band, border: null, radius: 0.16 });
    addCard(s, { x: 6.9, y: 1.28, w: 5.85, h: 0.66, fill: P.mark, border: null, radius: 0.16 });
    s.addText("Lekha.ai Active Clerk (Telegram · WhatsApp · Web)", { x: 7.14, y: 1.32, w: 5.37, h: 0.58, isTextBox: true, margin: 0, valign: "middle", fontSize: 14.5, bold: true, color: P.ink });

    const okIcon = await iconImg("LuCircleCheckBig", P.mark);
    const newPts = [
      ["Snap photo, speak EN/HI/KN, or forward hi@ mail", "Dual-pass OCR & Inbox agents structure data automatically as work happens."],
      ["One legal calendar across 8+ regimes", "6 onboarding questions build GST, IT/TDS, PF/ESI, FSSAI & ROC deadlines + custom tasks."],
      ["Proactive warnings in real rupees", "Catches unfiled suppliers (₹54,000) & 180-day blocks (₹1.8L) weeks early."],
      ["100% owner manual control & 4-digit PIN gate", "Edit any bill inline on web, pause reminders anytime; zero auto-filing."],
    ];
    newPts.forEach(([t, d], i) => {
      const py = 2.15 + i * 1.12;
      s.addImage({ data: okIcon, x: 7.16, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 7.56, y: py, w: 4.95, h: 0.28, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: P.white });
      s.addText(d, { x: 7.56, y: py + 0.3, w: 4.95, h: 0.62, isTextBox: true, margin: 0, fontSize: 10.8, color: P.mutedLight });
    });
  }

  // =========================================================================
  // SLIDE 4 — UI SPOTLIGHT 1: COMPLIANCE BEYOND GST & FORWARDED MAIL INBOX
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Big clear spotlight on /app/compliance and /app/compliance/inbox: urgent weekly items jump right off the screen, color tags distinguish GST vs TDS/IT vs PF/Labour vs FSSAI, and manual custom reminders/pause sit one click away.");
    addHeader(s, { kicker: "UI SPOTLIGHT 1 · OVERALL COMPLIANCE", title: "One schedule for GST, TDS, PF/ESI, FSSAI & inbox alerts" });

    // Large Clean Hero UI Left (7.2" wide!)
    addScreenMockup(s, { x: 0.58, y: 1.24, w: 7.25, shotName: "owner_compliance", urlLabel: "lekhaai.vercel.app/app/compliance · real production screen" });
    addCard(s, { x: 0.58, y: 6.14, w: 7.25, h: 0.68, fill: P.markSoft, border: P.mark, radius: 0.12 });
    s.addText("6 plain questions build exact 2026 dates · Custom Task creation · Pause Alerts toggle · Inline date rescheduling.", {
      x: 0.78, y: 6.18, w: 6.85, h: 0.6, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 11, bold: true, color: P.ink,
    });

    // Right Column: Inbox UI shot on top + 3 clean bullet highlights
    addScreenMockup(s, { x: 8.05, y: 1.24, w: 4.7, shotName: "owner_inbox", urlLabel: "/app/compliance/inbox · hi@ triage" });
    addCard(s, { x: 8.05, y: 4.62, w: 4.7, h: 2.2, fill: P.white, border: PAL_LINE(), radius: 0.14 });
    s.addText("How hi@lekhaai.xyz Saves Hours", { x: 8.24, y: 4.74, w: 4.32, h: 0.28, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: P.ink });
    s.addText(
      [
        "Extracts deadlines & challans from TRACES / EPFO / FSSAI emails",
        "Auto-closes matching open obligations as 'Done · a mail proved it'",
        "Drops OTPs immediately, deletes promos & blocks prompt injection",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 2, paraSpaceAfter: 5 } })),
      { x: 8.24, y: 5.08, w: 4.32, h: 1.64, isTextBox: true, margin: 0, fontSize: 10.4, color: P.ink2 }
    );
  }

  // Helper since PAL_LINE isn't exported
  function PAL_LINE() { return P.line; }

  // =========================================================================
  // SLIDE 5 — UI SPOTLIGHT 2: CREDIT GUARD & HIGHWAY TRUCK SHIELD
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Show real protection in rupees on /app/credit and /app/trucks: green/red split meter pins unfiled Hosur Castings ₹54,000; dark highway board blocks 190-day challans & alerts 8h extensions.");
    addHeader(s, { kicker: "UI SPOTLIGHT 2 · PROACTIVE RUPEE PROTECTION", title: "Stops ₹54,000 ITC loss & ₹1,80,000 highway fines early" });

    addCard(s, { x: 0.58, y: 1.24, w: 5.95, h: 5.58, fill: P.white, border: P.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.74, y: 1.4, w: 5.63, shotName: "owner_credit", urlLabel: "lekhaai.vercel.app/app/credit" });
    s.addText(
      [
        { text: "Credit Guard · GSTR-2B Match & Risk Pinning\n", options: { bold: true, fontSize: 13.5, color: P.safe, breakLine: true } },
        { text: "Green/red health bar surfaces ₹54,000 waiting on Hosur Castings. Lekha drafts polite WhatsApp reminders — dispatched only when the owner taps OK.", options: { fontSize: 10.8, color: P.ink2 } },
      ],
      { x: 0.76, y: 5.36, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );

    addCard(s, { x: 6.8, y: 1.24, w: 5.95, h: 5.58, fill: P.white, border: P.line, radius: 0.16 });
    addScreenMockup(s, { x: 6.96, y: 1.4, w: 5.63, shotName: "owner_trucks", urlLabel: "lekhaai.vercel.app/app/trucks" });
    s.addText(
      [
        { text: "Truck Shield · 180-Day Challan & 8-Hr Guard\n", options: { bold: true, fontSize: 13.5, color: P.risk, breakLine: true } },
        { text: "Consignment tickets block e-way generation on >180-day challans, share loginless Part-B driver links & alert before 8h s.129 exposure. Mock portal clearly SIMULATED.", options: { fontSize: 10.8, color: P.ink2 } },
      ],
      { x: 6.98, y: 5.36, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );
  }

  // =========================================================================
  // SLIDE 6 — UI SPOTLIGHT 3: THREE UNMISTAKABLE ROLE WORKSPACES
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Show why judges love the product craft: distinct color-coded workspaces eliminate cross-role confusion — Warm Counter Paper for shop owners, Deep Navy Practice Workbench for Accountants, and High-Contrast Yellow/Dark Kiosk for JanAI Café.");
    addHeader(s, { kicker: "UI SPOTLIGHT 3 · ROLE-DISTINCT UX", title: "Three custom interfaces tailored to owners, accountants & JanAI kiosks" });

    const roles = [
      {
        x: 0.58, shot: "owner_home", url: "/app · Shop Owner Desk",
        title: "Shop Owner Command Desk", tag: "WARM PAPER + YELLOW", tagBg: P.mark, tagCol: P.ink,
        d: "Overdue & weekly action radar, inline bill editor, custom tasks & 4-digit PIN filing gate.",
      },
      {
        x: 4.71, shot: "ca_clients", url: "/ca · Accountant Workbench",
        title: "Accountant Practice Console", tag: "DEEP NAVY SLATE", tagBg: P.blue, tagCol: P.white,
        d: "Dark navy multi-client dashboard showing overdue obligations, credit risk, notices & ₹200+20% earnings.",
      },
      {
        x: 8.84, shot: "janai_kiosk", url: "/janai · Assisted Kiosk",
        title: "JanAI Café Operator Mode", tag: "HIGH-CONTRAST KIOSK", tagBg: P.band, tagCol: P.mark,
        d: "Guided community kiosk gated behind spoken Kannada/Hindi consent & owner Café PIN (2468).",
      },
    ];
    for (const r of roles) {
      addCard(s, { x: r.x, y: 1.24, w: 3.91, h: 5.56, fill: P.white, border: P.line, radius: 0.16 });
      const usedH = addScreenMockup(s, { x: r.x + 0.14, y: 1.4, w: 3.63, shotName: r.shot, urlLabel: r.url });
      const iy = 1.4 + usedH + 0.18;
      addPill(s, { x: r.x + 0.2, y: iy, w: 2.05, h: 0.28, text: r.tag, fill: r.tagBg, color: r.tagCol, fontSize: 8.2 });
      s.addText(r.title, { x: r.x + 0.2, y: iy + 0.36, w: 3.51, h: 0.32, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: P.ink });
      s.addText(r.d, { x: r.x + 0.2, y: iy + 0.72, w: 3.51, h: 1.0, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink2 });
    }
  }

  // =========================================================================
  // SLIDE 7 — SMART DOMAIN ROUTING (REAL BUG FIXED) & MANUAL CONTROL
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Show a concrete AI engineering fix that judges appreciate: generic bots route unknown regulatory queries to GST accountants ('ask your accountant for FSSAI'). Lekha splits tax_accounting from regulatory_licensing cleanly and preserves manual web controls.");
    addHeader(s, { kicker: "TRUST & SMART ROUTING", title: "Why our bot never says 'ask your accountant' for an FSSAI question" });

    // Left: Simulated Telegram Chat Before / After Contrast
    addCard(s, { x: 0.58, y: 1.26, w: 6.1, h: 5.56, fill: P.white, border: P.line, radius: 0.16 });
    s.addText("Domain-Split Escalation (src/engine/flows/ask.ts)", { x: 0.82, y: 1.42, w: 5.6, h: 0.3, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: P.ink });

    // Owner question bubble
    addCard(s, { x: 1.65, y: 1.88, w: 4.8, h: 0.72, fill: "DCF8C6", border: "A3D98B", radius: 0.12 });
    s.addText("\"When is FSSAI annual return Form D1 due — and what about Schedule 3 cold-storage fee?\"", {
      x: 1.8, y: 1.94, w: 4.5, h: 0.6, isTextBox: true, margin: 0, valign: "middle", fontSize: 10.8, bold: true, color: P.ink,
    });

    // Old Broken Behavior card
    addCard(s, { x: 0.82, y: 2.78, w: 5.1, h: 0.96, fill: P.riskSoft, border: P.risk, radius: 0.12 });
    s.addText(
      [
        { text: "BEFORE (Old Blanket Escalation)\n", options: { bold: true, fontSize: 9.8, color: P.risk, breakLine: true } },
        { text: "\"🤔 I'm not sure. I've sent your question to your GST accountant.\"", options: { fontSize: 10.8, color: P.ink2 } },
      ],
      { x: 0.98, y: 2.86, w: 4.78, h: 0.8, isTextBox: true, margin: 0, valign: "middle" }
    );

    // Fixed Production Reply card
    addCard(s, { x: 0.82, y: 3.9, w: 5.62, h: 2.72, fill: P.safeSoft, border: P.safe, radius: 0.12 });
    s.addText(
      [
        { text: "AFTER (Live Tested Output · Compliance Rules + FoSCoS Portal)\n", options: { bold: true, fontSize: 9.8, color: P.safe, breakLine: true } },
        { text: "1. Covered Rule -> \"FSSAI licence holders must file Form D1 by 31 May. Late fee ₹100/day.\" (Cited: Reg 2.1 & 2.1.13)\n\n", options: { fontSize: 10.5, color: P.ink, breakLine: true } },
        { text: "2. Edge Detail -> \"Please check the official FoSCoS (FSSAI) portal (https://foscos.fssai.gov.in/) — track renewals in Compliance.\"", options: { fontSize: 10.5, bold: true, color: P.ink } },
      ],
      { x: 0.98, y: 4.02, w: 5.3, h: 2.48, isTextBox: true, margin: 0, valign: "top" }
    );

    // Right: Return UI + Manual Controls Summary
    addScreenMockup(s, { x: 6.95, y: 1.26, w: 5.8, shotName: "owner_return", urlLabel: "/app/return/2026-11 · PIN approval & exports" });
    addCard(s, { x: 6.95, y: 5.26, w: 5.8, h: 1.56, fill: P.band, border: null, radius: 0.14 });
    s.addText(
      [
        { text: "Full Human Manual Control Everywhere\n", options: { bold: true, fontSize: 13, color: P.mark, breakLine: true } },
        { text: "• Dual-pass OCR disagreements always ask the owner instead of guessing.\n", options: { fontSize: 10.5, color: P.white, breakLine: true } },
        { text: "• Inline manual bill editor on /app/bills/[id] + 4-digit PIN gate on returns.", options: { fontSize: 10.5, color: P.mutedLight } },
      ],
      { x: 7.18, y: 5.38, w: 5.34, h: 1.32, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 8 — 10-AGENT ARCHITECTURE & DETERMINISTIC CORE (Clean 4-Tier Visual)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("Clean non-cluttered architecture view: AI handles extraction, routing, voice & explanations across 10 specialized Lyzr agents; TypeScript code handles 100% of rupees, due dates, and e-way blocks.");
    addHeader(s, { kicker: "TECHNICAL ARCHITECTURE", title: "10 Lyzr agents + Sarvam voice loop + deterministic TS calculations", dark: true });

    // Top horizontal flow (3 Layers -> Clear separation)
    const pillars = [
      { n: "CHANNELS & VOICE", t: "Telegram · WhatsApp · Web", d: "One Postgres identity; Sarvam Saaras v4 (EN/HI/KN STT) & Bulbul v4 audio replies.", c: P.mark },
      { n: "ORCHESTRATION & MAIL", t: "Next.js 16 + QStash + IMAP", d: "hi@ mail poller auto-closes tasks, drops OTPs & purges spam; QStash retries outbox.", c: P.blueSoft },
      { n: "DETERMINISTIC BRAIN", t: "Zero AI Arithmetic (TS Code)", d: "GST totals, s.17(5) blocks, 180-day challans, notice day-clocks & QRMP dates.", c: P.safeSoft },
    ];
    pillars.forEach((p, i) => {
      const px = 0.58 + i * 4.14;
      addCard(s, { x: px, y: 1.28, w: 3.9, h: 1.56, fill: P.darkCard, border: P.lineDark, radius: 0.14 });
      s.addText(p.n, { x: px + 0.18, y: 1.42, w: 3.54, h: 0.22, isTextBox: true, margin: 0, fontSize: 9.2, bold: true, color: p.c });
      s.addText(p.t, { x: px + 0.18, y: 1.68, w: 3.54, h: 0.3, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: P.white });
      s.addText(p.d, { x: px + 0.18, y: 2.04, w: 3.54, h: 0.68, isTextBox: true, margin: 0, fontSize: 10.4, color: P.mutedLight });
    });

    // Center 10-Agent Strip cleanly formatted inside 1 cohesive panel (not 14 loose cards!)
    addCard(s, { x: 0.58, y: 3.04, w: 12.17, h: 2.28, fill: P.band2, border: P.mark, radius: 0.16 });
    s.addText("TEN SPECIALIZED LYZR AGENTS (WITH FALLBACK LLM & STRICT JSON SCHEMAS)", { x: 0.82, y: 3.18, w: 11.7, h: 0.26, isTextBox: true, margin: 0, fontSize: 10, bold: true, color: P.mark });
    const ag = [
      ["01 Router", "Intent & language"], ["02 Reader", "Vision bill OCR"], ["03 Verifier", "Dual-pass audit"], ["04 Intake", "Line cleanup"], ["05 Credit Guard", "2B chase drafts"],
      ["06 Truck Shield", "Part-B & 8h guard"], ["07 Return", "3B explanations"], ["08 Compliance Rules", "48 cited laws"], ["09 Notice Triage", "Part-B reply drafts"], ["10 Compliance Inbox", "hi@ mail classifier"],
    ];
    for (let i = 0; i < ag.length; i++) {
      const col = i % 5, row = Math.floor(i / 5);
      const ax = 0.82 + col * 2.38, ay = 3.54 + row * 0.84;
      addCard(s, { x: ax, y: ay, w: 2.24, h: 0.72, fill: P.band, border: P.lineDark, radius: 0.1 });
      s.addText(ag[i][0], { x: ax + 0.12, y: ay + 0.08, w: 2.0, h: 0.26, isTextBox: true, margin: 0, fontSize: 10.8, bold: true, color: P.mark });
      s.addText(ag[i][1], { x: ax + 0.12, y: ay + 0.36, w: 2.0, h: 0.26, isTextBox: true, margin: 0, fontSize: 9.5, color: P.mutedLight });
    }

    // Bottom Honesty Boundary Strip
    addCard(s, { x: 0.58, y: 5.52, w: 12.17, h: 1.32, fill: P.darkCard, border: P.lineDark, radius: 0.14 });
    s.addText(
      [
        { text: "Postgres + pgvector + Swappable Mock Portal (src/portal/)\n", options: { bold: true, fontSize: 13.5, color: P.white, breakLine: true } },
        { text: "48 dated GST & FSSAI laws embedded with vector + full-text fallback. Portal filings & supplier status use a swappable SIMULATED connector with outage retry queue ready for licensed GSP keys.", options: { fontSize: 11, color: P.mutedLight } },
      ],
      { x: 0.82, y: 5.64, w: 11.7, h: 1.08, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 9 — COMPETITIVE DIFFERENTIATION MATRIX (✓ / ✗ NATIVE TABLE)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Judges always ask 'Why not Tally, Vyapar, ClearTax, or ChatGPT?'. This single table answers in 3 seconds cleanly.");
    addHeader(s, { kicker: "COMPETITIVE MOAT", title: "Why Tally, ClearTax & generic AI chatbots don't replace Lekha.ai" });

    const hd = (txt, hi = false) => ({ text: txt, options: { fill: { color: hi ? P.mark : P.band }, color: hi ? P.ink : P.white, bold: true, fontSize: 12, align: "center" } });
    const ok = (txt = "✓ Yes") => ({ text: txt, options: { fill: { color: P.safeSoft }, color: P.safe, bold: true, fontSize: 11, align: "center" } });
    const no = (txt = "✗ No") => ({ text: txt, options: { fill: { color: P.white }, color: P.risk, bold: true, fontSize: 10.8, align: "center" } });
    const mid = (txt) => ({ text: txt, options: { fill: { color: P.amberSoft }, color: P.amber, bold: true, fontSize: 10.5, align: "center" } });

    const matrix = [
      [
        { text: "Capability for 6.3 Cr Bharat MSMEs", options: { fill: { color: P.band }, color: P.white, bold: true, fontSize: 12 } },
        hd("Tally / Vyapar"), hd("ClearTax"), hd("ChatGPT Wrapper"), hd("Lekha.ai", true),
      ],
      [{ text: "Zero-typing photo, PDF & EN/HI/KN voice in chat", options: { fill: { color: P.white }, bold: true, fontSize: 11 } }, no("✗ Manual entry"), no("✗ Web/desktop"), mid("Partial (no schema)"), ok("✓ 10-agent + Sarvam")],
      [{ text: "Overall Compliance beyond GST (FSSAI, PF/ESI, TDS, ROC)", options: { fill: { color: P.ground }, bold: true, fontSize: 11 } }, no("✗ GST/Acct only"), mid("GST / Income Tax"), mid("Guesses freely"), ok("✓ 8+ areas + custom")],
      [{ text: "Reads forwarded regulator mail (TRACES / EPFO / FSSAI)", options: { fill: { color: P.white }, bold: true, fontSize: 11 } }, no("✗ No"), no("✗ No"), no("✗ Unsafe PII"), ok("✓ hi@ inbox + auto-close")],
      [{ text: "Proactive ₹ ITC & 180-day e-way highway guard", options: { fill: { color: P.ground }, bold: true, fontSize: 11 } }, mid("Static reports"), mid("GSTR-2B recon"), no("✗ No ledger"), ok("✓ Alerts + driver links")],
      [{ text: "Domain-split routing (FSSAI -> FoSCoS, Tax -> CA)", options: { fill: { color: P.white }, bold: true, fontSize: 11 } }, no("✗ No"), no("✗ No"), no("✗ Hallucinates"), ok("✓ 48 cited laws + portals")],
      [{ text: "Multi-client CA console + JanAI Café + 4-digit PIN gate", options: { fill: { color: P.ground }, bold: true, fontSize: 11 } }, no("✗ Single shop"), mid("Enterprise CA"), no("✗ None"), ok("✓ Owner + CA + JanAI")],
    ];
    s.addTable(matrix, {
      x: 0.58, y: 1.28, w: 12.17, h: 4.5,
      colW: [4.25, 1.9, 1.9, 2.0, 2.12],
      border: { type: "solid", color: P.line, pt: 1 },
      margin: [0.08, 0.1, 0.08, 0.1],
      valign: "middle",
    });

    addCard(s, { x: 0.58, y: 5.96, w: 12.17, h: 0.86, fill: P.markSoft, border: P.mark, radius: 0.12 });
    s.addText("Bottom Line: Billing tools record history after mistakes happen. Lekha catches missing tax credits, highway penalties & statutory deadlines BEFORE money leaves the shop.", {
      x: 0.78, y: 6.02, w: 11.77, h: 0.74, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 11.5, bold: true, color: P.ink,
    });
  }

  // =========================================================================
  // SLIDE 10 — TAM / SAM / SOM + PRICING + UNIT ECONOMICS CHART
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("Show serious startup rigor: bottom-up TAM/SAM/SOM sizing, transparent finalized pricing, ~85% gross margin at ₹60 serve cost, and zero-CAC Accountant referral engine.");
    addHeader(s, { kicker: "MARKET, PRICING & UNIT ECONOMICS", title: "6.3 Cr MSMEs · ~85% gross margin on ₹399 Plus · CA referral flywheel", dark: true });

    // Left: Clean 3-Tier Funnel (TAM -> SAM -> SOM)
    const funnel = [
      { tag: "TAM", w: 4.3, v: "6.3 Crore Indian MSMEs", d: "Micro shops, food businesses, workshops & transporters facing GST or non-GST rules.", bg: P.darkCard, tc: P.mark },
      { tag: "SAM", w: 4.3, v: "~1.4 Cr Active Formalizing MSMEs", d: "GST-registered firms + FSSAI/PF/Shops-Act shops using WhatsApp/Telegram & small CAs.", bg: P.band2, tc: P.white },
      { tag: "SOM (Year 1–2)", w: 4.3, v: "1,000 CAs -> 25,000 Shops", d: "Onboarding 25 clients/CA via QR (₹200 bonus + 20% share) -> ₹1 Cr+ ARR potential.", bg: P.mark, tc: P.ink, darkTxt: true },
    ];
    funnel.forEach((f, i) => {
      const fy = 1.28 + i * 1.18;
      addCard(s, { x: 0.58, y: fy, w: f.w, h: 1.04, fill: f.bg, border: f.darkTxt ? null : P.lineDark, radius: 0.14 });
      s.addText(f.tag, { x: 0.76, y: fy + 0.1, w: 3.9, h: 0.22, isTextBox: true, margin: 0, fontSize: 9.2, bold: true, color: f.darkTxt ? P.ink2 : P.mark });
      s.addText(f.v, { x: 0.76, y: fy + 0.32, w: 3.9, h: 0.28, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: f.tc });
      s.addText(f.d, { x: 0.76, y: fy + 0.62, w: 3.9, h: 0.36, isTextBox: true, margin: 0, fontSize: 9.5, color: f.darkTxt ? P.ink2 : P.mutedLight });
    });

    // Center: Pricing Trio Compact Stack
    const prices = [
      { n: "Starter Owner", p: "₹0 Free", d: "Full compliance calendar, hi@ inbox alerts & monthly draft.", hi: false },
      { n: "Owner Plus (Popular)", p: "₹399 / mo  (₹299/mo yearly)", d: "Unlimited bills, Sarvam voice, e-way & priority alerts.", hi: true },
      { n: "Accountant Partner", p: "₹99 / client  (₹149 Pro)", d: "Multi-client console, Scrutiny ZIPs, bulk review + ₹200 & 20% share.", hi: false },
    ];
    prices.forEach((t, i) => {
      const py = 1.28 + i * 1.18;
      addCard(s, { x: 5.1, y: py, w: 3.55, h: 1.04, fill: t.hi ? P.markSoft : P.darkCard, border: t.hi ? P.mark : P.lineDark, radius: 0.14 });
      s.addText(t.n, { x: 5.26, y: py + 0.1, w: 3.23, h: 0.24, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: t.hi ? P.ink2 : P.mutedLight });
      s.addText(t.p, { x: 5.26, y: py + 0.34, w: 3.23, h: 0.3, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: t.hi ? P.ink : P.mark });
      s.addText(t.d, { x: 5.26, y: py + 0.66, w: 3.23, h: 0.32, isTextBox: true, margin: 0, fontSize: 9.4, color: t.hi ? P.ink2 : P.mutedLight });
    });

    // Right: Native Margin Chart (Monthly ₹ per business)
    addCard(s, { x: 8.85, y: 1.28, w: 3.9, h: 3.4, fill: P.white, border: null, radius: 0.14 });
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Monthly ₹", labels: ["AI+Infra Cost", "CA Pro Seat", "Plus (Yr)", "Plus (Mo)"], values: [60, 149, 299, 399] }],
      {
        x: 8.98, y: 1.38, w: 3.64, h: 3.18,
        barDir: "col", showTitle: true, title: "Unit Economics (₹ / business / mo)",
        titleFontFace: "+mn-lt", titleFontSize: 11.5, titleColor: P.ink,
        showLegend: false, showValue: true, dataLabelPosition: "outEnd", dataLabelColor: P.ink, dataLabelFontSize: 10,
        chartColors: [P.risk, P.blue, P.safe, P.amber],
        catAxisLabelColor: P.ink2, catAxisLabelFontSize: 9,
        valAxisLabelColor: P.ink3, valAxisLabelFontSize: 8.5, valAxisMaxVal: 460,
        valGridLine: { color: P.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    // Bottom Flywheel & GTM 5-Phase Strip
    addCard(s, { x: 0.58, y: 4.88, w: 12.17, h: 1.94, fill: P.darkCard, border: P.mark, radius: 0.14 });
    s.addText("90-DAY PILOT -> ACCOUNTANT FLYWHEEL -> COMMUNITY LIVELIHOODS", { x: 0.82, y: 5.04, w: 11.7, h: 0.26, isTextBox: true, margin: 0, fontSize: 10, bold: true, color: P.mark });
    s.addText(
      "Phase 1: 3 CAs & 10 Peenya shops  ·  Phase 2: Trade bodies & JanAI Cafés  ·  Phase 3: CA QR referrals (₹200 first-return bonus + 20% 12-month share in /ca/earnings)  ·  Phase 4: Multi-state/lang JSON config  ·  Phase 5: Consent-based MSME working-capital loans.",
      { x: 0.82, y: 5.36, w: 11.7, h: 0.68, isTextBox: true, margin: 0, fontSize: 11.5, color: P.white }
    );
    s.addText("Accountants double capacity without extra staff · JanAI Café operators earn per assisted business.", {
      x: 0.82, y: 6.18, w: 11.7, h: 0.36, isTextBox: true, margin: 0, fontSize: 11, bold: true, color: P.mutedLight,
    });
  }

  // =========================================================================
  // SLIDE 11 — VERIFIED EVALS & TIME SAVED (/ca/evals + CHART)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Present verified production test & eval results — showing /ca/evals and horizontal hours bar chart.");
    addHeader(s, { kicker: "VERIFIED BENCHMARKS", title: "6/6 gauntlet, 30/30 rules, 100% bill sample & 9/9 E2E passed" });

    addCard(s, { x: 0.58, y: 1.24, w: 6.1, h: 5.6, fill: P.white, border: P.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.74, y: 1.4, w: 5.78, shotName: "ca_evals", urlLabel: "lekhaai.vercel.app/ca/evals · live benchmark ledger" });
    s.addText("Every number tied to automated scripts (eval:offline + live AI + 113 unit tests + 9 Playwright E2E checks across en/hi/kn).", {
      x: 0.76, y: 5.42, w: 5.74, h: 1.2, isTextBox: true, margin: 0, fontSize: 11, bold: true, color: P.safe,
    });

    addCard(s, { x: 6.9, y: 1.24, w: 5.85, h: 3.14, fill: P.white, border: P.line, radius: 0.14 });
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Hours / month", labels: ["With Lekha.ai", "Accountant only", "Manual / Bag"], values: [5, 15, 20] }],
      {
        x: 7.06, y: 1.34, w: 5.53, h: 2.94,
        barDir: "bar", showTitle: true, title: "Owner hours on compliance paperwork / month",
        titleFontFace: "+mn-lt", titleFontSize: 12, titleColor: P.ink,
        showLegend: false, showValue: true, dataLabelPosition: "outEnd", dataLabelColor: P.ink, dataLabelFontSize: 11,
        chartColors: [P.safe, P.amber, P.risk],
        catAxisLabelColor: P.ink, catAxisLabelFontSize: 10.5,
        valAxisLabelColor: P.ink3, valAxisLabelFontSize: 9.5, valAxisMaxVal: 24,
        valGridLine: { color: P.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    const kpis = [
      { v: "6 / 6", l: "Gauntlet planted traps caught", c: P.safe },
      { v: "30 / 30", l: "Live rule Qs + 100% cited/honest", c: P.blue },
      { v: "100% · 12s", l: "Bills.read p95 on 10-bill run", c: P.amber },
      { v: "113 + 9", l: "Vitest + Playwright E2E green", c: P.ink },
    ];
    for (let i = 0; i < kpis.length; i++) {
      const k = kpis[i], col = i % 2, row = Math.floor(i / 2);
      const kx = 6.9 + col * 2.98, ky = 4.56 + row * 1.16;
      addCard(s, { x: kx, y: ky, w: 2.87, h: 1.04, fill: P.white, border: P.line, radius: 0.12 });
      s.addText(k.v, { x: kx + 0.16, y: ky + 0.12, w: 2.55, h: 0.42, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 20, bold: true, color: k.c });
      s.addText(k.l, { x: kx + 0.16, y: ky + 0.58, w: 2.55, h: 0.36, isTextBox: true, margin: 0, fontSize: 10, color: P.ink2 });
    }
  }

  // =========================================================================
  // SLIDE 12 — LIVE ACCESS QR + REAL VS SIMULATED HONESTY MATRIX
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Close with immediate interactivity: judges can scan the QR right now to test /try or open any demo portal.");
    addHeader(s, { kicker: "LIVE DEMO · JUDGE ACCESS", title: "Try Lekha.ai on your phone right now — and check every detail", dark: true });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 3.9, shotName: "try_chat", urlLabel: "/try · live bot & chat", caption: "Send Bills, Voice or Ask FSSAI", darkFrame: true });
    addScreenMockup(s, { x: 4.66, y: 1.24, w: 3.9, shotName: "story_mode", urlLabel: "/story · Sarvam Bulbul v4", caption: "Narrated Story Walkthrough", darkFrame: true });

    addCard(s, { x: 0.58, y: 4.56, w: 3.9, h: 2.34, fill: P.darkCard, border: P.safe, radius: 0.14 });
    s.addText("REAL IN PRODUCTION", { x: 0.78, y: 4.72, w: 3.5, h: 0.26, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: P.mark });
    s.addText(
      ["Dual-pass bill OCR & checks", "8+ legal calendars & hi@ mail inbox", "GSTR-2B matching, Tally & Scrutiny ZIP", "Telegram bot, web app & PIN audit log"].map((t, i) => ({
        text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 4 },
      })),
      { x: 0.78, y: 5.04, w: 3.5, h: 1.7, isTextBox: true, margin: 0, fontSize: 10.5, color: P.white }
    );

    addCard(s, { x: 4.66, y: 4.56, w: 3.9, h: 2.34, fill: P.darkCard, border: P.amber, radius: 0.14 });
    s.addText("SIMULATED & LABELLED", { x: 4.86, y: 4.72, w: 3.5, h: 0.26, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: P.mark });
    s.addText(
      ["Mock GST portal (e-way & filing ARN)", "Demo supplier filings & referral ledger", "WhatsApp Cloud API (built, awaiting Meta)", "Demos: /demo?as=gauntlet|accountant|janai"].map((t, i) => ({
        text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 4 },
      })),
      { x: 4.86, y: 5.04, w: 3.5, h: 1.7, isTextBox: true, margin: 0, fontSize: 10.2, color: P.mutedLight }
    );

    addCard(s, { x: 8.8, y: 1.24, w: 3.95, h: 5.66, fill: P.white, border: null, radius: 0.2 });
    addCard(s, { x: 8.8, y: 1.24, w: 3.95, h: 0.68, fill: P.mark, border: null, radius: 0.2 });
    s.addText("Lekha.ai · Judge Access", { x: 8.95, y: 1.29, w: 3.65, h: 0.58, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 16.5, bold: true, color: P.ink });
    s.addImage({ data: await qrImg("https://lekhaai.vercel.app/try"), x: 9.38, y: 2.22, w: 2.8, h: 2.8 });
    s.addText("Scan to open /try", { x: 8.95, y: 5.26, w: 3.65, h: 0.36, isTextBox: true, margin: 0, align: "center", fontFace: "Cambria", fontSize: 19, bold: true, color: P.ink });
    s.addText("lekhaai.vercel.app/try", { x: 8.95, y: 5.66, w: 3.65, h: 0.3, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 11.5, bold: true, color: P.blue });
    s.addText("Team wrapchiktech · Thank you!", { x: 8.95, y: 6.24, w: 3.65, h: 0.28, isTextBox: true, margin: 0, align: "center", fontSize: 11, color: P.ink3 });
  }

  await saveThemed(pres, HIGHLIGHTER_THEME, "02_NationalFinals_MasterPitch.pptx", [
    path.resolve("docs/Lekha.AI_Tech4Bharat_Deck_Winning.pptx"),
    "/home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck_Winning.pptx",
  ]);
}

main().catch((e) => { console.error(e); process.exit(1); });
