/**
 * Deck 2: Lekha AI Highlighter Brand Story Deck (11 Slides — Championship Redesign)
 * Visual System: Forest Ink Dark (#111512) + Warm Paper (#F7F6F2) + Highlighter Yellow (#FFD84A)
 * Distinct Structure: Story-driven case study of Vijaya Precision Works with varied zig-zag,
 * feature-split, timeline, and stacked-margin visuals (no duplicate S4-S6 frames!).
 */
import {
  pptxgen, iconImg, addCard, addPill, addWordmark, addFramedShot,
  addQrAccessCard, addMarginWaterfall, addHoursReductionBar, saveDeckFile, URL_DISPLAY,
} from "./deck-helpers.mjs";

const H = {
  dark: "111512",
  darkCard: "1B221D",
  paper: "F7F6F2",
  paper2: "ECEAE2",
  white: "FFFFFF",
  yellow: "FFD84A",
  yellowSoft: "FFF4C7",
  ink: "111512",
  ink2: "3C423E",
  ink3: "525853",
  mutedDark: "D2D6CF",
  line: "DFDDD4",
  lineDark: "333C36",
  safe: "0A7A46",
  safeSoft: "DDF3E6",
  risk: "C4361D",
  riskSoft: "FBE5DF",
  blue: "2350D8",
  blueSoft: "E5EBFC",
  amber: "8F5600",
  amberSoft: "FCECC7",
  headFont: "DejaVu Serif",
  bodyFont: "Noto Sans",
};

function addHighlighterChrome(slide, { kicker, title, dark = false, slideNum, total = 11 }) {
  slide.background = { color: dark ? H.dark : H.paper };
  slide.addText(kicker, { x: 0.58, y: 0.24, w: 10.5, h: 0.24, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 10.5, bold: true, charSpacing: 1.1, color: dark ? H.yellow : H.ink3 });
  slide.addText(title, { x: 0.58, y: 0.5, w: 12.17, h: 0.54, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 21, bold: true, color: dark ? H.white : H.ink });

  slide.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: dark ? H.lineDark : H.line, width: 0.75 } });
  slide.addText(`Lekha AI · Tech4Bharat PS 3.1 · Team wrapchiktech · ${URL_DISPLAY}`, { x: 0.58, y: 7.09, w: 10.2, h: 0.28, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 10, color: dark ? H.mutedDark : H.ink3 });
  slide.addText(`${slideNum} / ${total}`, { x: 11.45, y: 7.09, w: 1.3, h: 0.28, isTextBox: true, margin: 0, align: "right", fontFace: H.bodyFont, fontSize: 10, bold: true, color: dark ? H.yellow : H.ink3 });
}

export async function buildDeck2Highlighter() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha AI";
  pres.title = "Lekha AI — Highlighter Flagship Story Deck";

  // S1 — DARK CINEMA COVER (Clean Story Mode hero without cropped CTA overlap)
  {
    const s = pres.addSlide();
    s.background = { color: H.dark };
    s.addNotes("Open strong with Vijaya Precision Works: ordinary Peenya shopkeeper kept compliant on WhatsApp & Telegram.");
    await addWordmark(s, { x: 0.58, y: 0.44, logoSize: 0.48, onDark: true, fontFace: H.headFont, fontSize: 20, textColor: H.white });
    addPill(s, { x: 2.95, y: 0.5, w: 3.15, h: 0.36, text: "PS 3.1 · TEAM WRAPCHIKTECH", fill: H.darkCard, color: H.yellow, fontSize: 10, border: H.lineDark });

    s.addText(
      [
        { text: "Stop Losing Lakhs to ", options: { color: H.white, breakLine: true } },
        { text: "Quiet Compliance Leaks.", options: { color: H.yellow } },
      ],
      { x: 0.58, y: 1.32, w: 5.75, h: 1.55, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 31, bold: true }
    );
    s.addText(
      "Lekha AI turns crumpled bills, English/Hindi/Kannada voice notes, and tax mail into verified compliance across GST, TDS, PF/ESI & licences.",
      { x: 0.58, y: 2.98, w: 5.65, h: 1.0, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 12.6, color: H.mutedDark }
    );

    addCard(s, { x: 0.58, y: 4.14, w: 5.65, h: 0.68, fill: H.yellow, border: null, radius: 0.1 });
    s.addText("Free ₹0 (10 bills/mo) · Pro ₹400/mo Unlimited (₹350/mo yearly)", { x: 0.72, y: 4.2, w: 5.37, h: 0.56, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: H.bodyFont, fontSize: 12, bold: true, color: H.ink });

    [
      ["7 Lyzr Agents + TS Core", "Typed JSON + fast regex", H.yellow],
      ["Zero LLM Math", "Integer-paise TS engine", H.yellow],
      ["6/6 & 30/30 Eval", "Plus 16/16 Non-GST Hit@4", H.yellow],
      ["100% Human Gate", "Inline edits + 4-digit PIN", H.yellow],
    ].forEach(([v, d, c], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = 0.58 + col * 2.88, cy = 5.02 + row * 0.96;
      addCard(s, { x: cx, y: cy, w: 2.74, h: 0.84, fill: H.darkCard, border: H.lineDark, radius: 0.1 });
      s.addText(v, { x: cx + 0.16, y: cy + 0.1, w: 2.42, h: 0.28, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 13, bold: true, color: c });
      s.addText(d, { x: cx + 0.16, y: cy + 0.42, w: 2.42, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 10.6, color: H.mutedDark });
    });

    addFramedShot(s, {
      x: 6.48, y: 0.72, w: 6.27,
      shotName: "story_mode",
      label: "One Month at Vijaya Precision Works · Interactive Story",
      caption: "Explore live at lekhaai.xyz · Narrated with Sarvam Bulbul v4",
      dark: true, frameFill: H.darkCard, barFill: "0A0D0B", border: H.lineDark, labelColor: H.yellow, radius: 0.1, fontFace: H.bodyFont,
    });
  }

  // S2 — NOVEMBER EXPOSURE + 92% TIME REDUCTION BAR
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "REAL SHOP STAKES · BEYOND GST", title: "Real MSME traps: ₹2,54,000+ lost to nil-return fines & GST leaks", dark: false, slideNum: 2 });
    s.addNotes("Lead with ₹20k zero-income FSSAI D-1 field story + ₹54k credit lock + ₹1.8L road risk + 18h -> 1.5h drop.");

    addCard(s, { x: 0.58, y: 1.24, w: 4.5, h: 5.56, fill: H.dark, border: null, radius: 0.14 });
    s.addText("REAL MSME EXPOSURE", { x: 0.84, y: 1.46, w: 3.98, h: 0.26, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 10.5, bold: true, color: H.yellow });
    s.addText("₹2,54,000+", { x: 0.84, y: 1.8, w: 3.98, h: 0.78, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 38, bold: true, color: H.yellow });
    s.addText("₹54k frozen credit + ₹1.8L road fine risk + ₹20k skipped ₹0-income FSSAI D-1 penalty.", { x: 0.84, y: 2.66, w: 3.98, h: 0.66, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.8, color: H.mutedDark });

    addHoursReductionBar(s, {
      x: 0.82, y: 4.44, w: 4.02, h: 2.08,
      cOld: H.risk, cNew: H.safe, bgCard: H.white, borderColor: null,
      titleColor: H.ink, textColor: H.ink2, fontFace: H.bodyFont,
    });
    addPill(s, { x: 0.84, y: 3.55, w: 3.95, h: 0.42, text: "Proof: DRC-01C ₹30.8k → ₹10.8k net", fill: H.darkCard, color: H.yellow, fontSize: 10.8, border: H.lineDark });

    const leaks = [
      ["₹20,000 Zero-Income FSSAI Fine (Field Story)", "MSME owner assumed ₹0 income/expenses meant no filing; missed May 31 D-1 (₹100/d) until Dec notice.", H.amber],
      ["₹54,000 Supplier Default Freeze", "Hosur Castings skips GSTR-1: s.16(2)(aa) & Rule 36(4) lock buyer cash credit.", H.risk],
      ["₹1,80,000 Highway Detention (s.129)", "Missing 8h Part-B extension (Rule 138(10)) stops ₹5L freight; >180d docs block EWBs.", H.risk],
      ["TDS/PF/ESI Deadlines & Faded Bills (s.17(5))", "Guessing blurry thermal ink, food credit or missing TDS Form 138/140 (₹200/d) invites fines.", H.blue],
    ];
    leaks.forEach(([h, d, c], i) => {
      const ly = 1.24 + i * 1.42;
      s.addShape("rect", { x: 5.36, y: ly + 0.08, w: 0.08, h: 1.08, fill: { color: c }, line: { type: "none" } });
      s.addText(h, { x: 5.62, y: ly + 0.04, w: 7.1, h: 0.36, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 14.5, bold: true, color: H.ink });
      s.addText(d, { x: 5.62, y: ly + 0.44, w: 7.1, h: 0.72, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.8, color: H.ink2 });
      if (i < 3) s.addShape("line", { x: 5.62, y: ly + 1.28, w: 7.1, h: 0, line: { color: H.line, width: 0.75 } });
    });
  }

  // S3 — PARADIGM SHIFT (Clean >=12pt body)
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "DAILY WORKFLOW SHIFT", title: "No typing: snap photos, speak EN/HI/KN, or forward tax mail", dark: false, slideNum: 3 });
    s.addNotes("Contrast legacy desktop waiting with Lekha AI daily intake + manual control.");

    const xIcon = await iconImg("LuCircleX", H.risk);
    const okIcon = await iconImg("LuCircleCheckBig", H.safe);

    addCard(s, { x: 0.58, y: 1.26, w: 5.85, h: 5.45, fill: H.white, border: H.line, radius: 0.14 });
    s.addShape("rect", { x: 0.59, y: 1.27, w: 5.83, h: 0.62, fill: { color: H.riskSoft }, line: { type: "none" } });
    s.addText("Legacy Way (Paper Scramble & Generic AI)", { x: 0.82, y: 1.32, w: 5.35, h: 0.52, isTextBox: true, margin: 0, valign: "middle", fontFace: H.bodyFont, fontSize: 14, bold: true, color: H.risk });
    [
      ["Thermal receipts hoarded until deadline week", "Missing invoice dates & s.17(5) traps surface hours before cut-off."],
      ["Desktop software demands manual entry", "Small workshops fail to log purchases consistently across languages."],
      ["Blind to non-GST statutory filings", "Zero tracking for TDS Form 138/140, EPFO, FSSAI Form D1, or s.43B(h)."],
      ["Chatbots guess math or say 'ask your CA'", "Simple licensing questions waste CA capacity and frustrate owners."],
    ].forEach(([t, d], i) => {
      const py = 2.1 + i * 1.14;
      s.addImage({ data: xIcon, x: 0.84, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 1.24, y: py, w: 4.95, h: 0.3, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 12.2, bold: true, color: H.ink });
      s.addText(d, { x: 1.24, y: py + 0.32, w: 4.95, h: 0.68, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.ink2 });
    });

    addCard(s, { x: 6.9, y: 1.26, w: 5.85, h: 5.45, fill: H.dark, border: null, radius: 0.14 });
    s.addShape("rect", { x: 6.91, y: 1.27, w: 5.83, h: 0.62, fill: { color: H.yellow }, line: { type: "none" } });
    s.addText("Lekha AI Active Compliance Clerk", { x: 7.14, y: 1.32, w: 5.35, h: 0.52, isTextBox: true, margin: 0, valign: "middle", fontFace: H.bodyFont, fontSize: 14, bold: true, color: H.ink });
    [
      ["Telegram, WhatsApp, Web & Forwarded Mail", "Speak Saaras v4 voice notes (EN/HI/KN) or snap crumpled bills daily."],
      ["All 8+ Regimes — Including ₹0 Nil Returns", "6 setup questions track May 31 FSSAI D-1, TDS & PF/ESI — even at ₹0 turnover."],
      ["Proactive Rupee Warnings Weeks Early", "Flags ₹54,000 unfiled credit & stale challans before cash leaves shop."],
      ["Manual Web Override + 4-Digit PIN Gate", "Owners edit any extracted bill field inline and pause alerts anytime."],
    ].forEach(([t, d], i) => {
      const py = 2.1 + i * 1.14;
      s.addImage({ data: okIcon, x: 7.16, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 7.56, y: py, w: 4.95, h: 0.3, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 12.2, bold: true, color: H.white });
      s.addText(d, { x: 7.56, y: py + 0.32, w: 4.95, h: 0.68, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.mutedDark });
    });
  }

  // S4 — ASYMMETRIC FEATURE-HERO SPLIT: CREDIT GUARD (LARGE) + MANUAL OVERRIDE CARDS
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "UI SPOTLIGHT 1 · AUDIT PRECISION & MANUAL OVERRIDE", title: "Isolates ₹54k unfiled credit & lets owners edit bills manually", dark: false, slideNum: 4 });
    s.addNotes("Zoomed GSTR-2B Credit Guard large on left + manual field override & Sri Ganesh flag details on right.");

    addFramedShot(s, {
      x: 0.58, y: 1.24, w: 7.25,
      shotName: "crop_credit",
      label: "GSTR-2B Credit Health · Hosur Castings ₹54,000 Hold",
      caption: "Withholds missing-from-2B bills out of Table 4A under s.16(2)(aa) & Rule 36(4)",
      border: H.safe, radius: 0.1, fontFace: H.bodyFont,
    });

    const rightBlocks = [
      ["Dual-Pass OCR Verification", "Two passes check high-risk key fields. Ambiguous IDs/dates/totals null cleanly (`needs_info`) instead of silent guessing.", H.white, H.ink],
      ["Full Inline Manual Editing", "Tap any flagged bill (e.g. Sri Ganesh Hardware) on the web to correct supplier, invoice no, date & GST splits.", H.yellowSoft, H.ink],
      ["Tamper-Evident Audit Log", "Every manual edit records operator identity and timestamp inside PostgreSQL append-only audit triggers.", H.dark, H.yellow],
    ];
    rightBlocks.forEach(([h, d, bg, fg], i) => {
      const by = 1.24 + i * 1.88;
      addCard(s, { x: 8.1, y: by, w: 4.65, h: 1.7, fill: bg, border: bg === H.dark ? null : H.line, radius: 0.12 });
      s.addText(h, { x: 8.32, y: by + 0.16, w: 4.2, h: 0.32, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 13.2, bold: true, color: fg });
      s.addText(d, { x: 8.32, y: by + 0.54, w: 4.2, h: 1.0, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: bg === H.dark ? H.mutedDark : H.ink2 });
    });
  }

  // S5 — HORIZONTAL ZIG-ZAG BANDS: BEYOND GST SCHEDULE + HARDENED INBOX
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "UI SPOTLIGHT 2 · BEYOND GST + MAIL SECURITY", title: "All 33 statutory obligations + mail inbox that auto-closes tasks", dark: false, slideNum: 5 });
    s.addNotes("Distinct zig-zag composition: top band highlights Compliance schedule; bottom band highlights Hardened Inbox.");

    // Top Band
    addCard(s, { x: 0.58, y: 1.22, w: 7.45, h: 2.7, fill: H.white, border: H.line, radius: 0.12 });
    addFramedShot(s, { x: 0.72, y: 1.32, w: 3.25, shotName: "crop_compliance", label: "Statutory Schedule", border: H.line, radius: 0.08, fontFace: H.bodyFont });
    s.addText("Full Non-GST Coverage + Owner Control", { x: 4.18, y: 1.38, w: 3.68, h: 0.5, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 13.5, bold: true, color: H.blue });
    s.addText("• TDS 7th deposit & Form 138/140 (ex-24Q/26Q)\n• PF/ESI 15th monthly dues & State PT\n• FSSAI D1, KSPCB CTO & MSME s.43B(h)\n• Custom owner tasks + Pause Alerts toggle", {
      x: 4.18, y: 1.94, w: 3.68, h: 1.8, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.ink2,
    });

    // Top Right Callout
    addCard(s, { x: 8.24, y: 1.22, w: 4.51, h: 2.7, fill: H.yellowSoft, border: H.yellow, radius: 0.12 });
    s.addText("Built From 6 Plain Questions", { x: 8.48, y: 1.44, w: 4.03, h: 0.34, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 14, bold: true, color: H.ink });
    s.addText("No overwhelming ERPs. Shopkeepers answer 6 clear questions; Lekha AI generates an entire year of due dates while preserving custom reminders cleanly across syncs.", {
      x: 8.48, y: 1.88, w: 4.03, h: 1.8, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.6, color: H.ink2,
    });

    // Bottom Zig-Zag Band
    addCard(s, { x: 0.58, y: 4.14, w: 4.51, h: 2.68, fill: H.dark, border: null, radius: 0.12 });
    s.addText("Zero-Trust Mail Defense", { x: 0.84, y: 4.36, w: 4.0, h: 0.34, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 14, bold: true, color: H.yellow });
    s.addText("• Auto-closes matching open tasks on proof mail\n• Login OTPs & promos wiped on triage before AI\n• Strict Zod schemas & rule allowlists block injection", {
      x: 0.84, y: 4.82, w: 4.0, h: 1.8, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.4, color: H.mutedDark,
    });

    addCard(s, { x: 5.3, y: 4.14, w: 7.45, h: 2.68, fill: H.white, border: H.line, radius: 0.12 });
    addFramedShot(s, { x: 5.44, y: 4.24, w: 3.3, shotName: "crop_inbox", label: "Compliance Mail Inbox", border: H.line, radius: 0.08, fontFace: H.bodyFont });
    s.addText("Proof Emails Auto-Close Tasks", { x: 8.92, y: 4.36, w: 3.64, h: 0.45, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 13.5, bold: true, color: H.safe });
    s.addText("Forwarded EPFO, TRACES & Pollution Board receipts update due dates or close matching open obligations cleanly without manual data entry.", {
      x: 8.92, y: 4.88, w: 3.64, h: 1.7, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.4, color: H.ink2,
    });
  }

  // S6 — DARK HIGHWAY TIMELINE + RETURN PIN LOCK
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "UI SPOTLIGHT 3 · HIGHWAY SHIELD & PIN RETURN", title: "Stops ₹1,80,000 road penalties & locks returns behind PIN 2468", dark: false, slideNum: 6 });
    s.addNotes("Contrast highway e-way guards with owner-verified PIN return signing.");

    addCard(s, { x: 0.58, y: 1.24, w: 5.45, h: 5.56, fill: H.dark, border: null, radius: 0.14 });
    s.addText("TRUCK SHIELD LOGIC", { x: 0.84, y: 1.46, w: 4.9, h: 0.26, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 10.5, bold: true, color: H.yellow });
    s.addText("₹1,80,000 Saved on Road Detention", { x: 0.84, y: 1.78, w: 4.9, h: 0.72, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 21, bold: true, color: H.white });

    [
      ["1. >180-Day Document Gate", "Jan 2025 GSTN rule blocks EWB generation on aged base documents/challans before dispatch.", H.risk],
      ["2. 8-Hour Part-B Alert (Rule 138(10))", "Alerts before expiry on ₹5L+ freight, avoiding s.129(1) 200% tax seizures (₹1,80,000).", H.yellow],
      ["3. Loginless Driver Pass + Outage Queue", "Drivers share passes via link; approved GSTR-3B returns retry automatically on portal recovery.", H.safe],
    ].forEach(([h, d, c], i) => {
      const cy = 2.68 + i * 1.32;
      addCard(s, { x: 0.84, y: cy, w: 4.93, h: 1.16, fill: H.darkCard, border: H.lineDark, radius: 0.1 });
      s.addText(h, { x: 1.04, y: cy + 0.12, w: 4.53, h: 0.3, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 11.8, bold: true, color: c });
      s.addText(d, { x: 1.04, y: cy + 0.44, w: 4.53, h: 0.62, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 10.6, color: H.mutedDark });
    });

    addFramedShot(s, {
      x: 6.3, y: 1.24, w: 6.45,
      shotName: "crop_return",
      label: "Table 3.1(a), 4A & s.17(5) Review · Manual PIN Sign-Off",
      caption: "Owners verify every tax head before signing with 4-digit PIN (3-try chat abort)",
      border: H.line, radius: 0.1, fontFace: H.bodyFont,
    });
    addCard(s, { x: 6.3, y: 5.84, w: 6.45, h: 0.96, fill: H.safeSoft, border: H.safe, radius: 0.1 });
    s.addText("Plus: Consignment desk visual status cards show valid EWBs vs blocked >180d movements clearly.", {
      x: 6.52, y: 5.96, w: 6.0, h: 0.72, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: H.bodyFont, fontSize: 11.4, bold: true, color: H.safe,
    });
  }

  // S7 — TRUST & SMART ROUTING PROOF (FSSAI CASE STUDY)
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "TRUST & ESCALATION INTELLIGENCE", title: "Grounded statutory answers + safe CA fallback when unsure", dark: true, slideNum: 7 });
    s.addNotes("Clean dark contrast slide demonstrating fixed routing & cited statute answers.");

    addCard(s, { x: 0.58, y: 1.24, w: 12.17, h: 0.88, fill: H.darkCard, border: H.lineDark, radius: 0.12 });
    s.addText("Owner Asks: \"When is FSSAI annual return Form D1 due, and what about Schedule 4 cold-chain rules?\"", {
      x: 0.86, y: 1.32, w: 11.6, h: 0.72, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: H.headFont, fontSize: 14.5, bold: true, color: H.yellow,
    });

    addCard(s, { x: 0.58, y: 2.34, w: 5.85, h: 4.46, fill: H.darkCard, border: H.risk, radius: 0.14 });
    addPill(s, { x: 0.84, y: 2.6, w: 2.55, h: 0.36, text: "BEFORE · BROKEN PUNTING", fill: H.riskSoft, color: H.risk, fontSize: 10 });
    s.addText("\"I'm not sure about that detail. I've forwarded your question to your GST accountant.\"", {
      x: 0.84, y: 3.16, w: 5.3, h: 1.12, isTextBox: true, margin: 0, wrap: true, fontFace: H.headFont, fontSize: 16.5, bold: true, color: H.white,
    });
    addCard(s, { x: 0.84, y: 4.5, w: 5.3, h: 2.02, fill: "1F1615", border: "5A2923", radius: 0.1 });
    s.addText("Why Judges Penalize Blanket Escalation", { x: 1.04, y: 4.64, w: 4.9, h: 0.3, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 11.5, bold: true, color: "FCA5A5" });
    s.addText("• GST Chartered Accountants do not issue FSSAI food licences.\n• Dumping non-tax queries onto CAs destroys firm productivity.\n• Owners distrust assistants that deflect straightforward rules.", {
      x: 1.04, y: 5.02, w: 4.9, h: 1.36, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.mutedDark,
    });

    addCard(s, { x: 6.9, y: 2.34, w: 5.85, h: 4.46, fill: "102B20", border: H.safe, radius: 0.14 });
    addPill(s, { x: 7.16, y: 2.6, w: 2.95, h: 0.36, text: "AFTER · VERIFIED DOMAIN SPLIT", fill: H.safeSoft, color: H.safe, fontSize: 10 });
    [
      ["1. Covered Laws (48 Rules)", "Answers immediately: FSSAI Form D1 is due 31 May with ₹100/day penalty."],
      ["2. Unlisted Licence Edge Detail", "Links directly to foscos.fssai.gov.in / labour.gov.in — zero nuisance CA tickets."],
      ["3. True Tax Judgement Calls", "Routes only genuine ITC, rate, or notice questions to the linked CA Console."],
    ].forEach(([st, sd], i) => {
      const sy = 3.16 + i * 1.15;
      addCard(s, { x: 7.16, y: sy, w: 5.3, h: 0.98, fill: "0A2018", border: "1E5C42", radius: 0.1 });
      s.addText(st, { x: 7.36, y: sy + 0.1, w: 4.9, h: 0.28, isTextBox: true, margin: 0, fontFace: H.bodyFont, fontSize: 11.8, bold: true, color: "6EE7B7" });
      s.addText(sd, { x: 7.36, y: sy + 0.42, w: 4.9, h: 0.48, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11, color: H.white });
    });
  }

  // S8 — THREE INTERFACES (Persona-action pills + concrete bottom value footer)
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "BUILT FOR REAL FIELD ADOPTION", title: "Three unmistakable UIs for Owners, CA Firms & Assisted Kiosks", dark: false, slideNum: 8 });
    s.addNotes("Persona-centric role isolation stops confusion between self-serve owners, CA advisors, and kiosk operators.");

    const cards = [
      { shot: "crop_bills", label: "Owner · Bill Register & Edit", badge: "SHOP OWNER · WEB & CHAT", fg: H.amber, bg: H.amberSoft, t: "Shop Owner Command Desk", d: "Surfaces overdue dues first & opens inline manual field editing for flagged receipts.", foot: "Demo PIN 2468 · Clean Auto-Save + Audit Trail" },
      { shot: "owner_compliance", label: "Canteen · FSSAI Demo", badge: "FOOD & MESS · PIN 2468", fg: H.blue, bg: H.blueSoft, t: "Annapoorna Canteen & Mess (FSSAI)", d: "Demonstrates ₹20,000 FSSAI Form D-1/FoSCoS fine protection, 12-staff ESI & 43B(h).", foot: "1-Click Compliance Pack (Tally XML + XLSX + JSON)" },
      { shot: "janai_kiosk", label: "JanAI · Assisted Operator", badge: "JANAI CAFÉ · VOICE KIOSK", fg: H.ink, bg: H.yellowSoft, t: "Assisted Community Kiosk", d: "Helps zero-smartphone owners digitize paper locally with spoken EN/HI/KN playback.", foot: "5-Try / 15-Min Kiosk PIN Lockout" },
    ];
    cards.forEach((c, i) => {
      const cx = 0.58 + i * 4.14;
      addCard(s, { x: cx, y: 1.24, w: 3.89, h: 5.56, fill: H.white, border: H.line, radius: 0.12 });
      addFramedShot(s, { x: cx + 0.14, y: 1.4, w: 3.61, shotName: c.shot, label: c.label, radius: 0.08, fontFace: H.bodyFont });
      addPill(s, { x: cx + 0.18, y: 4.14, w: 2.7, h: 0.34, text: c.badge, fill: c.bg, color: c.fg, fontSize: 10 });
      s.addText(c.t, { x: cx + 0.18, y: 4.6, w: 3.53, h: 0.34, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 14, bold: true, color: H.ink });
      s.addText(c.d, { x: cx + 0.18, y: 5.0, w: 3.53, h: 1.02, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.ink2 });
      addCard(s, { x: cx + 0.18, y: 6.14, w: 3.53, h: 0.46, fill: c.bg, border: H.line, radius: 0.08 });
      s.addText(c.foot, { x: cx + 0.24, y: 6.16, w: 3.41, h: 0.42, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: H.bodyFont, fontSize: 10.6, bold: true, color: c.fg });
    });
  }

  // S9 — ARCHITECTURE & COMPETITIVE TABLE (>= 11pt crisp cells)
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "ENGINEERING & COMPETITIVE EDGE", title: "7 Lyzr AI agents + deterministic TS engine vs. legacy billing tools", dark: true, slideNum: 9 });
    s.addNotes("Technical precision + crisp incumbent comparison.");

    [
      ["7 Lyzr Agents + Deterministic Core", "Regex menu shortcuts, direct PDF vision bypass, and Credit/E-way/Returns moved into tested TS."],
      ["Hybrid RAG + Strict Citations", "768-dim cosine similarity + sanitized FTS fallback across 48 dated statutes + 33 calendar items."],
      ["Deterministic Integer-Paise Core", "Rule 88A ITC set-off, Table 3.1(a)/4A/4B(1)/4D & audit log triggers never rely on LLM arithmetic."],
    ].forEach(([h, d], i) => {
      const ay = 1.24 + i * 1.84;
      addCard(s, { x: 0.58, y: ay, w: 4.45, h: 1.66, fill: H.darkCard, border: H.lineDark, radius: 0.12 });
      s.addText(h, { x: 0.8, y: ay + 0.16, w: 4.0, h: 0.34, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 13.5, bold: true, color: H.yellow });
      s.addText(d, { x: 0.8, y: ay + 0.56, w: 4.0, h: 0.96, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.mutedDark });
    });

    const rows = [
      ["Capability", "Lekha AI", "Tally", "ClearTax", "AI Chat"].map((h, ci) => ({
        text: h, options: { fill: { color: ci === 1 ? H.yellow : H.darkCard }, color: ci === 1 ? H.ink : H.white, bold: true, fontFace: H.bodyFont, fontSize: 11, align: ci === 0 ? "left" : "center", valign: "middle" },
      })),
      ...([
        ["Voice/Photo (EN/HI/KN)", "✓ Native", "✗ Manual", "~ CSV", "~ Noisy"],
        ["Dual-Pass OCR + Edit", "✓ Verified", "✗ None", "✗ Minimal", "✗ Guesses"],
        ["8+ Laws + Mail Inbox", "✓ Built-in", "✗ Accts", "~ Ent.", "✗ None"],
        ["Zero LLM Arithmetic", "✓ Code math", "✓ Engine", "✓ Engine", "✗ Fails"],
        ["2B Hold + 180d Road", "✓ Early", "✗ Late", "~ CA audit", "✗ None"],
        ["CA Tax vs FoSCoS", "✓ Split", "✗ None", "✗ None", "✗ Punts"],
      ].map((r, ri) => r.map((c, ci) => ({
        text: c,
        options: {
          fill: { color: ci === 1 ? "123526" : ri % 2 === 0 ? "181F1A" : H.darkCard },
          color: ci === 1 ? "7FF0B8" : c.startsWith("✗") ? "F88F7B" : H.mutedDark,
          bold: ci <= 1, fontFace: H.bodyFont, fontSize: 10.8, align: ci === 0 ? "left" : "center", valign: "middle",
        },
      })))),
    ];
    s.addTable(rows, {
      x: 5.26, y: 1.24, w: 7.49,
      colW: [2.55, 1.38, 1.18, 1.2, 1.18],
      rowH: [0.54, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72],
      border: { type: "solid", color: H.lineDark, pt: 0.75 },
    });
  }

  // S10 — WORKLOAD-BACKED UNIT ECONOMICS + VERIFIED EVALS
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "ECONOMICS & VERIFICATION", title: "8/8 eval suites green & transparent Free ₹0 / Pro ₹400/mo pricing", dark: false, slideNum: 10 });
    s.addNotes("Combine persisted eval ledger + transparent unit economics waterfall + simulated adapter disclosure.");

    addFramedShot(s, { x: 0.58, y: 1.24, w: 4.85, shotName: "crop_evals", label: "Automated Evaluation & Benchmark Ledger", caption: "6/6 Gauntlet · 30/30 GST · 16/16 Hit@4 · 50/50 Keys", radius: 0.1, fontFace: H.bodyFont });

    addMarginWaterfall(s, {
      x: 5.7, y: 1.24, w: 7.05, h: 2.52,
      cAi: H.risk, cInfra: H.amber, cMargin: H.safe,
      fontFace: H.bodyFont, titleColor: H.ink, textColor: H.ink, mutedColor: H.ink3,
      bgCard: H.white, borderColor: H.line,
    });

    [
      ["100% · 12.0s p95 Vision", "10-bill sample (<15s SLA) + 113 unit + 9 E2E browser tests green.", H.safeSoft, H.safe],
      ["Direct MSME Pricing (Zero Caps)", "Free ₹0/mo (10 bills) · Pro ₹400/mo (₹350/mo yearly = ₹4,200/yr) strictly unlimited.", H.yellowSoft, H.ink],
    ].forEach(([h, d, bg, fg], i) => {
      const rx = 5.7 + i * 3.59;
      addCard(s, { x: rx, y: 3.92, w: 3.46, h: 1.28, fill: bg, border: H.line, radius: 0.1 });
      s.addText(h, { x: rx + 0.16, y: 4.04, w: 3.14, h: 0.3, isTextBox: true, margin: 0, fontFace: H.headFont, fontSize: 12.5, bold: true, color: fg });
      s.addText(d, { x: rx + 0.16, y: 4.38, w: 3.14, h: 0.72, isTextBox: true, margin: 0, wrap: true, fontFace: H.bodyFont, fontSize: 10.8, color: H.ink2 });
    });

    addCard(s, { x: 0.58, y: 5.4, w: 12.17, h: 1.38, fill: H.dark, border: null, radius: 0.12 });
    s.addText("Real vs Simulated Disclosure: Live in prod: Dual-pass OCR, 8+ legal calendars, mail inbox, GSTR-2B matching, Tally-ready XLSX/CSV + Scrutiny ZIP & Saaras/Bulbul voice. Clearly simulated: GST portal ARN/e-way sandbox & WhatsApp Cloud awaiting Meta approval.", {
      x: 0.84, y: 5.56, w: 11.65, h: 1.06, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: H.bodyFont, fontSize: 11.2, color: H.mutedDark,
    });
  }

  // S11 — FLUSH QR FINALE (Zero collision above PIN strip!)
  {
    const s = pres.addSlide();
    addHighlighterChrome(s, { kicker: "LIVE EVALUATION AT YOUR SEAT", title: "Scan to test Lekha AI live on lekhaai.xyz", dark: true, slideNum: 11 });
    s.addNotes("Final interactive invite cleanly clearing the demo PIN footer bar.");

    addFramedShot(s, {
      x: 0.58, y: 1.22, w: 7.42,
      shotName: "try_chat",
      label: "Interactive Web, Voice & Telegram Sandbox",
      dark: true, frameFill: H.darkCard, barFill: "0A0D0B", border: H.lineDark, labelColor: H.yellow, radius: 0.1, fontFace: H.bodyFont,
    });

    addCard(s, { x: 0.58, y: 6.32, w: 7.42, h: 0.54, fill: H.darkCard, border: H.lineDark, radius: 0.08 });
    s.addText("Unified Demo PIN: 2468 across Vijaya Shop, Annapoorna Canteen & JanAI · EN / HI / KN", { x: 0.76, y: 6.38, w: 7.06, h: 0.42, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: H.bodyFont, fontSize: 11.2, bold: true, color: H.yellow });

    await addQrAccessCard(s, {
      x: 8.32, y: 1.22, w: 4.43, h: 5.64,
      bannerFill: H.yellow, bannerTextColor: H.ink,
      title: "Lekha AI · Live Access",
      sublines: "Ask: 'When is FSSAI Form D1 due?'\nDrop a receipt photo & edit inline\nTeam wrapchiktech · Thank you!",
      accentColor: H.blue,
      fontFace: H.bodyFont, headFont: H.headFont,
    });
  }

  return saveDeckFile(pres, "02_Highlighter_Brand_Deck.pptx", {
    name: "Lekha AI Highlighter Brand",
    headFontFace: H.headFont,
    bodyFontFace: H.bodyFont,
    colors: { dk1: H.ink, lt1: H.paper, dk2: H.ink2, lt2: H.white, accent1: H.yellow, accent2: H.safe, accent3: H.risk, accent4: H.blue, accent5: H.amber, accent6: H.darkCard, hlink: H.blue, folHlink: H.ink3 },
  });
}
