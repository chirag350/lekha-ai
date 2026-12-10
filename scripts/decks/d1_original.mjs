/**
 * Deck 1: Original Classic Tech4Bharat Style (10 Slides — Upgraded Championship Edition)
 * Visual System: Pure white background, signature top-left purple oval halo + real Lekha AI logo,
 * DejaVu Serif navy headings, pastel bordered panels, crimson accents, royal blue footer.
 */
import {
  pptxgen, iconImg, lekhaLogoImg, addCard, addFramedShot, addQrAccessCard, addMarginWaterfall, saveDeckFile,
  URL_DISPLAY,
} from "./deck-helpers.mjs";

const O = {
  bg: "FFFFFF",
  navy: "1B365D",
  royal: "1D4ED8",
  purple: "6D28D9",
  purpleSoft: "F3EEFE",
  crimson: "B91C1C",
  crimsonSoft: "FDECEC",
  ice: "EEF5FB",
  mint: "E8F8F0",
  mintText: "0A7A46",
  cream: "FEF7E6",
  creamText: "925400",
  lavender: "F4F2FB",
  ink2: "334155",
  muted: "64748B",
  border: "C4D4E6",
  headFont: "DejaVu Serif",
  bodyFont: "Noto Sans",
};

function addOriginalChrome(slide, logoData, { kicker, title, slideNum, totalSlides = 10 }) {
  slide.background = { color: O.bg };
  slide.addShape("ellipse", { x: 0.34, y: 0.2, w: 1.98, h: 0.68, fill: { color: O.purpleSoft }, line: { color: O.purple, width: 1.5 } });
  slide.addImage({ data: logoData, x: 0.48, y: 0.35, w: 0.36, h: 0.36 });
  slide.addText("Lekha AI", { x: 0.89, y: 0.34, w: 1.32, h: 0.38, isTextBox: true, margin: 0, valign: "middle", fontFace: O.headFont, fontSize: 13.5, bold: true, color: O.purple });

  slide.addText(kicker, { x: 2.5, y: 0.2, w: 8.1, h: 0.24, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.5, bold: true, color: O.crimson });
  slide.addText(title, { x: 2.5, y: 0.46, w: 8.2, h: 0.5, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 18.5, bold: true, color: O.navy });
  slide.addText("TECH4BHARAT\nPS 3.1 · GAVS", { x: 10.85, y: 0.22, w: 1.9, h: 0.58, isTextBox: true, margin: 0, align: "right", valign: "middle", fontFace: O.bodyFont, fontSize: 10, bold: true, color: O.royal });
  slide.addShape("line", { x: 0.58, y: 1.04, w: 12.17, h: 0, line: { color: O.border, width: 0.8 } });

  slide.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: O.royal, width: 1.1 } });
  slide.addText(`Lekha AI · Overall MSME Compliance Desk · ${URL_DISPLAY}`, { x: 0.58, y: 7.09, w: 9.8, h: 0.28, isTextBox: true, margin: 0, fontFace: O.bodyFont, fontSize: 10, color: O.royal });
  slide.addText(`${slideNum} / ${totalSlides}`, { x: 11.4, y: 7.09, w: 1.35, h: 0.28, isTextBox: true, margin: 0, align: "right", fontFace: O.bodyFont, fontSize: 10, bold: true, color: O.navy });
}

export async function buildDeck1Original() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha AI";
  pres.title = "Lekha AI — Original Style Tech4Bharat Deck";

  const logoLight = await lekhaLogoImg({ onDark: false });

  // S1 — HERO OVERVIEW (Clean single hero frame + 3 high-impact rows)
  {
    const s = pres.addSlide();
    s.background = { color: O.bg };
    s.addNotes("Open with the original Tech4Bharat framing upgraded for overall MSME compliance across GST, IT/TDS, PF/ESI & licensing.");
    s.addShape("ellipse", { x: 0.48, y: 0.36, w: 2.55, h: 0.86, fill: { color: O.purpleSoft }, line: { color: O.purple, width: 1.8 } });
    s.addImage({ data: logoLight, x: 0.68, y: 0.53, w: 0.5, h: 0.5 });
    s.addText("Lekha AI", { x: 1.24, y: 0.51, w: 1.65, h: 0.54, isTextBox: true, margin: 0, valign: "middle", fontFace: O.headFont, fontSize: 20, bold: true, color: O.purple });
    s.addText("TECH4BHARAT PS 3.1 · TEAM WRAPCHIKTECH", { x: 3.18, y: 0.55, w: 3.3, h: 0.46, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: O.bodyFont, fontSize: 10.5, bold: true, color: O.royal });

    s.addText(
      [
        { text: "AI Compliance Clerk for ", options: { color: O.navy } },
        { text: "6.3 Crore Indian MSMEs", options: { color: O.crimson } },
      ],
      { x: 0.58, y: 1.48, w: 5.85, h: 1.15, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 27, bold: true }
    );
    s.addText(
      "Captures bills by photo or voice (EN / HI / KN), tracks statutory obligations beyond GST, protects buyer tax credit, and leaves final control strictly with owner & CA.",
      { x: 0.58, y: 2.74, w: 5.75, h: 1.02, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 12.2, color: O.ink2 }
    );

    const strips = [
      ["Multi-Regime Coverage", "GST, IT, TDS Form 138/140, PF/ESI, FSSAI & local licences", O.ice, O.royal],
      ["Deterministic Ledger Math", "Integer-paise TS engine; zero LLM arithmetic; PIN sign-off", O.mint, O.mintText],
      ["Smart Domain Routing", "Tax edge cases to linked CA; licensing to FoSCoS / govt portals", O.cream, O.crimson],
    ];
    strips.forEach(([h, b, fill, fg], i) => {
      const sy = 3.96 + i * 0.98;
      addCard(s, { x: 0.58, y: sy, w: 5.75, h: 0.86, fill, border: O.border, radius: 0.05 });
      s.addText(h, { x: 0.78, y: sy + 0.1, w: 5.35, h: 0.28, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 12, bold: true, color: fg });
      s.addText(b, { x: 0.78, y: sy + 0.42, w: 5.35, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11, color: O.ink2 });
    });

    addFramedShot(s, {
      x: 6.55, y: 0.72, w: 6.2,
      shotName: "owner_home",
      label: "Shop Owner Command Desk · Free ₹0 / Pro ₹400/mo",
      caption: "Live at lekhaai.xyz · PIN 2468 · Compliance Pack ZIP & 2026 IMS",
      border: O.border, radius: 0.06, fontFace: O.bodyFont,
    });

    s.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: O.royal, width: 1.1 } });
    s.addText(`Lekha AI · Overall MSME Compliance Desk · ${URL_DISPLAY}`, { x: 0.58, y: 7.09, w: 10.5, h: 0.28, isTextBox: true, margin: 0, fontFace: O.bodyFont, fontSize: 10, color: O.royal });
    s.addText("1 / 10", { x: 11.4, y: 7.09, w: 1.35, h: 0.28, isTextBox: true, margin: 0, align: "right", fontFace: O.bodyFont, fontSize: 10, bold: true, color: O.navy });
  }

  // S2 — PROBLEM STATEMENT (Hero-stat left anchor inside 2x2 boxes — no empty voids)
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "MOTIVATION & PROBLEM SPACE", title: "Small businesses lose ₹2.54L+ — inside & outside GST", slideNum: 2 });
    s.addNotes("Present the concrete compliance burden CAs and MSME owners fight every month.");

    const cards = [
      ["₹20,000", "Zero-Income FSSAI Trap (Field Story)", "MSME owner assumed ₹0 sales & ₹0 expenses meant zero filing; missed May 31 Form D-1 → ₹100/d fine hit in December.", O.ice, O.royal],
      ["₹54,000", "Locked Input Credit", "Vendor skips GSTR-1: under s.16(2)(aa) & Rule 36(4), buyer cash stays frozen.", O.crimsonSoft, O.crimson],
      ["₹1,80,000", "Highway s.129 Risk", "Missed 8h Part-B window (Rule 138(10)) invites 200% fine; >180d docs block EWBs.", O.cream, O.creamText],
      ["18 hrs/mo", "Uncapped Fees & Buried Mail", "TDS (₹200/d), PF/ESI, s.43B(h) & TRACES alerts buried inside unsorted shop email.", O.lavender, O.purple],
    ];
    cards.forEach(([num, h, d, bg, col], i) => {
      const colI = i % 2, rowI = Math.floor(i / 2);
      const cx = 0.58 + colI * 6.22, cy = 1.24 + rowI * 2.15;
      addCard(s, { x: cx, y: cy, w: 5.95, h: 1.95, fill: bg, border: col, borderW: 1, radius: 0.05 });
      s.addText(num, { x: cx + 0.24, y: cy + 0.22, w: 2.1, h: 0.62, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 25, bold: true, color: col });
      s.addText(h, { x: cx + 2.42, y: cy + 0.24, w: 3.3, h: 0.36, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 14, bold: true, color: O.navy });
      s.addText(d, { x: cx + 2.42, y: cy + 0.66, w: 3.3, h: 1.05, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.4, color: O.ink2 });
    });

    addCard(s, { x: 0.58, y: 5.65, w: 12.17, h: 1.15, fill: O.mint, border: O.mintText, radius: 0.05 });
    s.addText("Key Insight: ₹2,54,000+ real exposure (GST freezes + ₹0-turnover statutory fines) and 18 hours/mo drop by 92% inside the owner's everyday chat.", {
      x: 0.85, y: 5.82, w: 11.6, h: 0.82, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: O.headFont, fontSize: 13.5, bold: true, color: O.mintText,
    });
  }

  // S3 — HORIZONTAL PIPELINE WITH ARROWS & CONCRETE PAYLOADS
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "SOLUTION PIPELINE", title: "How Lekha AI turns shop-floor chaos into checked filings", slideNum: 3 });
    s.addNotes("4-stage horizontal pipeline showing strict trust boundaries between AI perception and deterministic TypeScript ledger code.");

    const arrow = await iconImg("LuArrowRight", O.royal);
    const stages = [
      ["1. Ingress", "LuCamera", "Telegram, WhatsApp, Web & IMAP mail; Saaras v4 STT (EN/HI/KN).", "Thermal PDF / Voice", O.ice, O.royal],
      ["2. Specialist AI + TS Core", "LuCpu", "7 Lyzr agents (direct PDF vision bypass) + deterministic TypeScript engine.", "Structured JSON", O.lavender, O.purple],
      ["3. Exact Code", "LuCalculator", "Integer-paise math: 3.1a, 4A, 4B(1)/4D & s.17(5) rules.", "Zero LLM Math", O.cream, O.creamText],
      ["4. Manual Gate", "LuShieldCheck", "Inline bill edits, custom tasks, pause toggle & 4-digit PIN.", "Audit Log Append", O.mint, O.mintText],
    ];
    stages.forEach(async ([t, icon, d, chip, bg, col], i) => {
      const sx = 0.58 + i * 3.12;
      addCard(s, { x: sx, y: 1.28, w: 2.8, h: 3.25, fill: bg, border: col, radius: 0.06 });
      s.addImage({ data: await iconImg(icon, col), x: sx + 0.18, y: 1.46, w: 0.36, h: 0.36 });
      s.addText(t, { x: sx + 0.62, y: 1.46, w: 2.02, h: 0.36, isTextBox: true, margin: 0, valign: "middle", fontFace: O.headFont, fontSize: 13, bold: true, color: col });
      s.addText(d, { x: sx + 0.18, y: 1.98, w: 2.44, h: 1.65, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.4, color: O.ink2 });
      addCard(s, { x: sx + 0.18, y: 3.84, w: 2.44, h: 0.44, fill: "FFFFFF", border: col, radius: 0.04 });
      s.addText(chip, { x: sx + 0.22, y: 3.86, w: 2.36, h: 0.4, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: O.bodyFont, fontSize: 10.5, bold: true, color: col });
      if (i < 3) s.addImage({ data: arrow, x: sx + 2.86, y: 2.75, w: 0.2, h: 0.2 });
    });

    addCard(s, { x: 0.58, y: 4.82, w: 12.17, h: 1.96, fill: O.ice, border: O.border, radius: 0.05 });
    s.addText("Engineered for Indian Mobile Networks, Voice & CA Scrutiny", { x: 0.84, y: 4.98, w: 11.5, h: 0.34, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 14, bold: true, color: O.navy });
    s.addText(
      [
        "Voice Guidance: Sarvam Saaras v4 speech-to-text & Bulbul v4 text-to-speech across English, Hindi, and Kannada.",
        "Outbox & Audit Safety: Transactional retry queue with WhatsApp/Telegram failover + PostgreSQL append-only audit log.",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 1, paraSpaceAfter: 8 } })),
      { x: 0.84, y: 5.44, w: 11.5, h: 1.18, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.8, color: O.ink2 }
    );
  }

  // S4 — BEYOND GST: ASYMMETRIC SPLIT (Large Compliance UI Left + 3 Inbox/Control Cards Right)
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "OVERALL COMPLIANCE & EMAIL TRIAGE", title: "Statutory deadlines beyond GST + privacy-hardened mail inbox", slideNum: 4 });
    s.addNotes("Break away from twin cards: show unified compliance schedule large alongside 3 crisp operational cards.");

    addFramedShot(s, {
      x: 0.58, y: 1.24, w: 7.25,
      shotName: "crop_compliance",
      label: "Unified Statutory Calendar (GST, TDS, PF/ESI, FSSAI & KSPCB)",
      caption: "6 setup questions → 33 dates (tracks ₹0 nil returns) + custom tasks & pause switch",
      border: O.border, radius: 0.05, fontFace: O.bodyFont,
    });

    const rightCards = [
      ["Dedicated Compliance Mail Inbox", "Forward TRACES, EPFO, FSSAI & Municipal mails — auto-closes matching open obligations when proof of payment arrives.", O.lavender, O.purple],
      ["OTP & Promo Data Minimization", "Login OTPs & non-compliance promos are wiped cleanly on triage before any AI call; untrusted mail stays isolated.", O.mint, O.mintText],
      ["Full Human Scheduling Control", "Owners add bespoke shop licence tasks, reschedule dates inline & mute alerts globally without breaking statutory sync.", O.cream, O.creamText],
    ];
    rightCards.forEach(([t, d, bg, fg], i) => {
      const cy = 1.24 + i * 1.9;
      addCard(s, { x: 8.18, y: cy, w: 4.57, h: 1.72, fill: bg, border: fg, radius: 0.05 });
      s.addText(t, { x: 8.38, y: cy + 0.14, w: 4.17, h: 0.32, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 12.8, bold: true, color: fg });
      s.addText(d, { x: 8.38, y: cy + 0.5, w: 4.17, h: 1.08, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.2, color: O.ink2 });
    });
  }

  // S5 — ZOOMED FOCAL CROPS: CREDIT GUARD & HIGHWAY SHIELD (2x readable UI + Bottom Audit Metric Strip)
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "WORKING CAPITAL & HIGHWAY GUARD", title: "Withholds ₹54k unfiled ITC & blocks ₹1.8L road penalties early", slideNum: 5 });
    s.addNotes("Zoomed UI cards show readable Hosur Castings ₹54k hold and Ends Soon ₹1.8L road warning.");

    addFramedShot(s, { x: 0.58, y: 1.22, w: 5.95, shotName: "crop_credit", label: "s.16(2)(aa) / Rule 36(4) Vendor Hold & 1-Tap Follow-Up", border: O.mintText, radius: 0.05, fontFace: O.bodyFont });
    addFramedShot(s, { x: 6.8, y: 1.22, w: 5.95, shotName: "crop_trucks", label: ">180-Day Jan 2025 EWB Block & 8h Part-B Guard", border: O.crimson, radius: 0.05, fontFace: O.bodyFont });

    const strip = [
      ["DRC-01C Math Ready", "₹30,800 gap → ₹20k explained → ₹10,800 DRC-03 payable", O.ice, O.royal],
      ["s.43B(h) MSME Watch", "Tracks 45-day micro/small supplier payment cutoffs automatically", O.mint, O.mintText],
      ["Tally-Ready Exports", "Generates registers.xlsx/csv + Scrutiny ZIP with blocked_credit_17_5.csv", O.cream, O.creamText],
    ];
    strip.forEach(([h, d, bg, fg], i) => {
      const sx = 0.58 + i * 4.14;
      addCard(s, { x: sx, y: 5.44, w: 3.89, h: 1.36, fill: bg, border: fg, radius: 0.05 });
      s.addText(h, { x: sx + 0.18, y: 5.56, w: 3.53, h: 0.3, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 12.2, bold: true, color: fg });
      s.addText(d, { x: sx + 0.18, y: 5.92, w: 3.53, h: 0.78, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.8, color: O.ink2 });
    });
  }

  // S6 — THREE DISTINCT WORKSPACES (With persona benefit footer)
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "UNMISTAKABLE ROLE SEPARATION", title: "Tailored UIs for Shop Owners, CAs & JanAI Community Kiosks", slideNum: 6 });
    s.addNotes("Three distinct UI skins eliminate context confusion across shop owners, CA firms & JanAI kiosk staff.");

    const roles = [
      { shot: "crop_bills", lbl: "Owner · Reconciled VPW & 2026 IMS", t: "Shop Owner Workspace", d: "Clean routine bills auto-save (Edit/Undo); returns, 2026 IMS & e-way wait for PIN 2468.", tag: "Owner PIN 2468 · Clean Auto-Save", fill: O.ice, fg: O.royal },
      { shot: "owner_compliance", lbl: "Canteen Demo · FSSAI Focus", t: "Annapoorna Canteen & Mess", d: "Prevents the ₹20,000 FSSAI Form D-1/FoSCoS fine, tracks 12-staff ESI (not PF) & vendor PDFs.", tag: "Canteen Demo PIN 2468 · FSSAI Active", fill: O.lavender, fg: O.purple },
      { shot: "janai_kiosk", lbl: "JanAI Café · Assisted Kiosk Mode", t: "Assisted Community Kiosk", d: "Operator scans paper bills locally while zero-smartphone owners approve by PIN.", tag: "5-Try / 15-Min Lockout Protection", fill: O.mint, fg: O.mintText },
    ];
    roles.forEach((r, i) => {
      const rx = 0.58 + i * 4.14;
      addCard(s, { x: rx, y: 1.24, w: 3.89, h: 5.56, fill: r.fill, border: O.border, radius: 0.05 });
      addFramedShot(s, { x: rx + 0.14, y: 1.4, w: 3.61, shotName: r.shot, label: r.lbl, border: O.border, radius: 0.04, fontFace: O.bodyFont });
      s.addText(r.t, { x: rx + 0.18, y: 4.18, w: 3.53, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 14, bold: true, color: r.fg });
      s.addText(r.d, { x: rx + 0.18, y: 4.58, w: 3.53, h: 1.35, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.4, color: O.ink2 });
      addCard(s, { x: rx + 0.18, y: 6.12, w: 3.53, h: 0.48, fill: "FFFFFF", border: r.fg, radius: 0.04 });
      s.addText(r.tag, { x: rx + 0.22, y: 6.14, w: 3.45, h: 0.44, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: O.bodyFont, fontSize: 10.5, bold: true, color: r.fg });
    });
  }

  // S7 — SMART ESCALATION & PIN APPROVAL (Eliminates 1.33" blank void under screenshot)
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "TRUST & ACCURACY ENGINEERING", title: "Dual-pass OCR cross-check & domain-split escalation", slideNum: 7 });
    s.addNotes("Explain exact dual-pass vision conflict resolution + FSSAI FoSCoS routing + PIN return confirmation.");

    addCard(s, { x: 0.58, y: 1.24, w: 6.0, h: 5.56, fill: O.ice, border: O.border, radius: 0.05 });
    s.addText("Why Our Bot Never Punts Licensing to Your GST CA", { x: 0.82, y: 1.44, w: 5.52, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: O.headFont, fontSize: 14, bold: true, color: O.navy });

    addCard(s, { x: 0.82, y: 1.92, w: 5.52, h: 1.12, fill: O.crimsonSoft, border: O.crimson, radius: 0.05 });
    s.addText("Broken Blanket Escalation (Before)", { x: 1.0, y: 2.02, w: 5.15, h: 0.26, isTextBox: true, margin: 0, fontFace: O.bodyFont, fontSize: 10.8, bold: true, color: O.crimson });
    s.addText("FSSAI Form D1 / Schedule 4 question → 'Rule is outside library -> advise consulting a qualified CA.'", { x: 1.0, y: 2.34, w: 5.15, h: 0.62, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11, color: O.ink2 });

    addCard(s, { x: 0.82, y: 3.2, w: 5.52, h: 1.95, fill: O.mint, border: O.mintText, radius: 0.05 });
    s.addText("Production Domain-Split Router (Tested 30/30 + 16/16)", { x: 1.0, y: 3.32, w: 5.15, h: 0.28, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.8, bold: true, color: O.mintText });
    s.addText(
      [
        "Tax edge cases (ITC, s.17(5), TDS rates) → Client's linked CA queue",
        "Covered statutes → Cited answer (Form D1 due 31 May, ₹100/day penalty)",
        "Unlisted licence detail → Direct portal link (foscos.fssai.gov.in / labour.gov.in)",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 2, paraSpaceAfter: 5 } })),
      { x: 1.0, y: 3.68, w: 5.15, h: 1.38, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.8, color: O.ink2 }
    );

    addCard(s, { x: 0.82, y: 5.3, w: 5.52, h: 1.32, fill: O.cream, border: O.creamText, radius: 0.05 });
    s.addText("Dual-Pass OCR Field Resolution", { x: 1.0, y: 5.4, w: 5.15, h: 0.26, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 11.5, bold: true, color: O.creamText });
    s.addText("Ambiguous IDs/dates/totals null cleanly for owner confirmation; tax-split mismatches warn & open inline web edits.", { x: 1.0, y: 5.7, w: 5.15, h: 0.82, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.8, color: O.ink2 });

    addFramedShot(s, { x: 6.84, y: 1.24, w: 5.9, shotName: "crop_return", label: "Table 3.1(a), 4A & s.17(5) Review + 4-Digit PIN", border: O.border, radius: 0.05, fontFace: O.bodyFont });
    addCard(s, { x: 6.84, y: 5.48, w: 5.9, h: 1.32, fill: O.mint, border: O.mintText, radius: 0.05 });
    s.addText("Zero Autonomous Filing Guarantee", { x: 7.06, y: 5.6, w: 5.46, h: 0.28, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 12.2, bold: true, color: O.mintText });
    s.addText("Final returns release only after owner 4-digit PIN approval (3-try chat abort) and persist cleanly through GST portal outages.", { x: 7.06, y: 5.94, w: 5.46, h: 0.74, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11, color: O.ink2 });
  }

  // S8 — COMPETITIVE COMPARISON MATRIX
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "COMPETITIVE POSITIONING", title: "How Lekha AI compares to Tally, ClearTax & generic AI", slideNum: 8 });
    s.addNotes("Apples-to-apples comparison tuned for practicing CAs and product judges.");

    const tableRows = [
      ["Feature", "Lekha AI", "Tally / Vyapar", "ClearTax", "Generic AI"].map((h, ci) => ({
        text: h,
        options: { fill: { color: ci === 1 ? O.purple : O.navy }, color: "FFFFFF", bold: true, fontFace: O.bodyFont, fontSize: 11.5, align: ci === 0 ? "left" : "center", valign: "middle" },
      })),
      ...([
        ["Voice & Photo Intake (EN / HI / KN)", "✓ Native", "✗ Manual entry", "~ CSV upload", "~ Unstructured"],
        ["Dual-Pass OCR + Inline Field Edit", "✓ Verified", "✗ None", "✗ Minimal", "✗ Guesses"],
        ["Non-GST Calendar (TDS, PF, FSSAI) + Inbox", "✓ Built-in", "✗ Accts only", "~ Enterprise", "✗ Stateless"],
        ["100% Integer-Paise Deterministic Math", "✓ Zero AI math", "✓ Rule engine", "✓ Rule engine", "✗ Fails math"],
        ["2B Supplier Hold + 8h/180d Road Guard", "✓ Mid-month", "✗ Month-end", "~ Post-audit", "✗ None"],
        ["Domain Split (CA Tax vs FoSCoS Portal)", "✓ Smart router", "✗ None", "✗ None", "✗ Generic punts"],
        ["CA Console + Assisted Kiosk PIN Flow", "✓ End-to-end", "~ Desktop", "✓ High seat fee", "✗ None"],
      ].map((r, ri) => r.map((c, ci) => ({
        text: c,
        options: {
          fill: { color: ci === 1 ? O.mint : ri % 2 === 0 ? "FFFFFF" : O.ice },
          color: ci === 1 ? O.mintText : c.startsWith("✗") ? O.crimson : O.ink2,
          bold: ci <= 1, fontFace: O.bodyFont, fontSize: 11,
          align: ci === 0 ? "left" : "center", valign: "middle",
        },
      })))),
    ];

    s.addTable(tableRows, {
      x: 0.58, y: 1.26, w: 12.17,
      colW: [4.3, 2.0, 1.95, 1.95, 1.97],
      rowH: [0.54, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58],
      border: { type: "solid", color: O.border, pt: 0.75 },
    });

    addCard(s, { x: 0.58, y: 6.08, w: 12.17, h: 0.74, fill: O.cream, border: O.creamText, radius: 0.05 });
    s.addText("Key Edge: Incumbents record history after mistakes happen. Lekha AI flags unfiled suppliers, road traps & statutory dues before cash leaves the shop.", {
      x: 0.82, y: 6.16, w: 11.68, h: 0.58, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: O.bodyFont, fontSize: 11.4, bold: true, color: O.navy,
    });
  }

  // S9 — PRICING & WORKLOAD-BACKED UNIT ECONOMICS WATERFALL
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "BUSINESS MODEL & SUSTAINABILITY", title: "Free ₹0 (10 bills/mo) & Pro ₹400/mo Strictly Unlimited", slideNum: 9 });
    s.addNotes("Direct-to-MSME pricing: ₹0 Free (10 bills/mo) & ₹400/mo Pro (₹350/mo yearly, unlimited bills).");

    [
      ["TAM: 6.3 Cr Indian MSMEs", "Shops, workshops, food units & fleet operators across India.", O.ice, O.royal],
      ["SAM: ~1.4 Cr Formalized Firms", "Active GST & licensed MSMEs using mobile messaging daily.", O.lavender, O.purple],
      ["Direct MSME Distribution", "Telegram, Web, hi@ email forwarding & JanAI Café kiosks · 1-click CA Pack.", O.mint, O.mintText],
    ].forEach(([h, d, bg, fg], i) => {
      const fy = 1.24 + i * 1.28;
      addCard(s, { x: 0.58, y: fy, w: 3.85, h: 1.14, fill: bg, border: fg, radius: 0.05 });
      s.addText(h, { x: 0.76, y: fy + 0.14, w: 3.5, h: 0.32, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 12, bold: true, color: fg });
      s.addText(d, { x: 0.76, y: fy + 0.5, w: 3.5, h: 0.54, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.6, color: O.ink2 });
    });

    [
      ["Free Plan · ₹0/mo", "Up to 10 bills/mo, compliance calendar, deadline reminders & Q&A.", O.ice, O.royal],
      ["Lekha Pro · ₹400/mo", "Strictly unlimited bills (₹350/mo yearly), voice, hi@ bills+mail, IMS & CA Pack.", O.cream, O.crimson],
      ["1-Click CA Compliance Pack", "Included in Pro: Tally XML, formatted Excel registers, GSTR-1 JSON & summary.", O.lavender, O.purple],
    ].forEach(([h, d, bg, fg], i) => {
      const ty = 1.24 + i * 1.28;
      addCard(s, { x: 4.66, y: ty, w: 3.85, h: 1.14, fill: bg, border: fg, radius: 0.05 });
      s.addText(h, { x: 4.84, y: ty + 0.14, w: 3.5, h: 0.32, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 12, bold: true, color: fg });
      s.addText(d, { x: 4.84, y: ty + 0.5, w: 3.5, h: 0.54, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.6, color: O.ink2 });
    });

    addMarginWaterfall(s, {
      x: 8.74, y: 1.24, w: 4.01, h: 3.7,
      cAi: O.crimson, cInfra: O.creamText, cMargin: O.mintText,
      fontFace: O.bodyFont, titleColor: O.navy, textColor: O.ink2, mutedColor: O.muted,
      bgCard: "FFFFFF", borderColor: O.border,
    });

    addCard(s, { x: 0.58, y: 5.18, w: 12.17, h: 1.62, fill: O.ice, border: O.border, radius: 0.05 });
    s.addText("Full Hackathon Transparency: Live vs. Swappable Sandbox Adapters", { x: 0.84, y: 5.34, w: 11.5, h: 0.3, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 13, bold: true, color: O.navy });
    s.addText("Production Live: Dual-pass OCR, 8+ legal calendars, mail inbox, GSTR-2B matching, Tally-ready XLSX/CSV + Scrutiny ZIP, Saaras/Bulbul voice, audit log & Telegram/Web. Clearly Simulated: GST portal ARN/e-way sandbox & WhatsApp Cloud awaiting Meta approval.", {
      x: 0.84, y: 5.7, w: 11.5, h: 0.94, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 11.2, color: O.ink2,
    });
  }

  // S10 — VERIFIED RESULTS & FLUSH QR ACCESS
  {
    const s = pres.addSlide();
    addOriginalChrome(s, logoLight, { kicker: "VERIFICATION & LIVE DEMO", title: "Proven eval benchmarks & live access at lekhaai.xyz", slideNum: 10 });
    s.addNotes("Exact dataset scores + instant QR test.");

    addFramedShot(s, { x: 0.58, y: 1.24, w: 5.65, shotName: "crop_evals", label: "Persisted Automated Benchmark Ledger", caption: "116 Vitest invariants + 8/8 Eval suites + Playwright E2E", border: O.border, radius: 0.05, fontFace: O.bodyFont });

    const kpis = [
      ["6 / 6 Gauntlet", "Poisoned bill traps caught", O.mint, O.mintText],
      ["30 / 30 + 16 / 16", "GST Q&A & Non-GST Hit@4", O.ice, O.royal],
      ["100% (4.5s p50 / 9.3s p95)", "50-bill OCR + 30/30 rules (6/6 traps)", O.cream, O.creamText],
      ["18h → 1.5h / mo", "92% reduction in shop paperwork", O.lavender, O.purple],
    ];
    kpis.forEach(([v, l, bg, fg], i) => {
      const ky = 1.24 + i * 1.42;
      addCard(s, { x: 6.46, y: ky, w: 2.75, h: 1.28, fill: bg, border: fg, radius: 0.05 });
      s.addText(v, { x: 6.62, y: ky + 0.16, w: 2.43, h: 0.44, isTextBox: true, margin: 0, fontFace: O.headFont, fontSize: 16.5, bold: true, color: fg });
      s.addText(l, { x: 6.62, y: ky + 0.68, w: 2.43, h: 0.44, isTextBox: true, margin: 0, wrap: true, fontFace: O.bodyFont, fontSize: 10.8, color: O.ink2 });
    });

    await addQrAccessCard(s, {
      x: 9.42, y: 1.24, w: 3.33, h: 5.56,
      bannerFill: O.purple, bannerTextColor: "FFFFFF",
      title: "Scan to Test Live",
      sublines: "Owner Demo PIN: 2468\nJanAI Kiosk PIN: 2468\nAsk: 'FSSAI Form D1 due date?'",
      accentColor: O.royal, border: O.purple,
      fontFace: O.bodyFont, headFont: O.headFont,
    });
  }

  return saveDeckFile(pres, "01_Original_Style_Deck.pptx", {
    name: "Lekha AI Original Classic",
    headFontFace: O.headFont,
    bodyFontFace: O.bodyFont,
    colors: { dk1: O.navy, lt1: "FFFFFF", dk2: O.ink2, lt2: O.ice, accent1: O.purple, accent2: O.royal, accent3: O.crimson, accent4: O.mintText, accent5: O.creamText, accent6: O.muted, hlink: O.royal, folHlink: O.muted },
  });
}
