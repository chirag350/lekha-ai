/**
 * Deck 5: Deep Midnight Tech Keynote (10 Slides — Championship Engineering Redesign)
 * Visual System: Full-Dark Obsidian Indigo (#090E1C), DejaVu Sans Mono technical tags + Noto Sans,
 * Electric Cyan (#38BDF8), Emerald (#34D399), Amber (#FBBF24), Coral (#FB7185).
 * Unique Diagrams: Trust-Boundary Swimlane + Bharat Failure Strip, Dual-Pass OCR State Machine,
 * Security Email Data-Flow Diagram, 3 Horizontal Fintech Guard Rows, Margin Waterfall.
 */
import {
  pptxgen, iconImg, shotImg, addCard, addPill, addWordmark, addFramedShot,
  addQrAccessCard, addMarginWaterfall, saveDeckFile, URL_DISPLAY,
} from "./deck-helpers.mjs";

const K = {
  bg: "090E1C",
  card: "131B33",
  card2: "192444",
  border: "273660",
  cyan: "38BDF8",
  cyanSoft: "102B48",
  emerald: "34D399",
  emeraldSoft: "0E3028",
  amber: "FBBF24",
  amberSoft: "33250C",
  coral: "FB7185",
  coralSoft: "391724",
  white: "F8FAFC",
  muted: "CBD5E1",
  dim: "94A3B8",
  headFont: "Noto Sans",
  bodyFont: "Noto Sans",
  monoFont: "DejaVu Sans Mono",
};

function addKeynoteChrome(slide, { kicker, title, slideNum, total = 10 }) {
  slide.background = { color: K.bg };
  slide.addShape("rect", { x: 0.58, y: 0.27, w: 0.2, h: 0.2, fill: { color: K.cyan }, line: { type: "none" } });
  slide.addText(kicker, { x: 0.88, y: 0.24, w: 10.0, h: 0.24, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 10.5, bold: true, color: K.cyan });
  slide.addText(title, { x: 0.58, y: 0.52, w: 12.17, h: 0.52, isTextBox: true, margin: 0, wrap: true, fontFace: K.headFont, fontSize: 21, bold: true, color: K.white });

  slide.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: K.border, width: 0.75 } });
  slide.addText(`Lekha AI · Auditable Compliance Architecture · ${URL_DISPLAY}`, { x: 0.58, y: 7.09, w: 10.2, h: 0.28, isTextBox: true, margin: 0, fontFace: K.bodyFont, fontSize: 10, color: K.dim });
  slide.addText(`${slideNum} / ${total}`, { x: 11.45, y: 7.09, w: 1.3, h: 0.28, isTextBox: true, margin: 0, align: "right", fontFace: K.monoFont, fontSize: 10, bold: true, color: K.cyan });
}

function addGlowCard(slide, { x, y, w, h, topColor = K.cyan, fill = K.card }) {
  addCard(slide, { x, y, w, h, fill, border: K.border, radius: 0.1 });
  slide.addShape("rect", { x: x + 0.05, y, w: w - 0.1, h: 0.055, fill: { color: topColor }, line: { type: "none" } });
}

export async function buildDeck5MidnightKeynote() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha AI";
  pres.title = "Lekha AI — Midnight Developer & Systems Keynote";

  // S1 — KEYNOTE COVER (Monospace tech tags + dark story hero, zero redundant white QR box)
  {
    const s = pres.addSlide();
    s.background = { color: K.bg };
    s.addNotes("Developer Keynote opener: bounded AI agents + deterministic tax engine + manual control.");
    await addWordmark(s, { x: 0.58, y: 0.42, logoSize: 0.48, onDark: true, fontFace: K.headFont, fontSize: 20, textColor: K.white });
    addPill(s, { x: 2.95, y: 0.48, w: 3.55, h: 0.36, text: "SYSTEMS KEYNOTE · WRAPCHIKTECH", fill: K.card, color: K.cyan, fontSize: 10, border: K.border });

    s.addText("[7 LYZR AGENTS]  [DIRECT PDF VISION]  [ZERO LLM MATH]", {
      x: 0.58, y: 1.12, w: 5.8, h: 0.28, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 10.2, bold: true, color: K.emerald,
    });
    s.addText(
      [
        { text: "Auditable AI Compliance.", options: { color: K.white, breakLine: true } },
        { text: "Deterministic Ledger.", options: { color: K.cyan } },
      ],
      { x: 0.58, y: 1.48, w: 5.75, h: 1.5, isTextBox: true, margin: 0, wrap: true, fontFace: K.headFont, fontSize: 32, bold: true }
    );
    s.addText(
      "Turning noisy thermal bills, EN/HI/KN voice notes & emails into integer-paise filings across GST, TDS, PF/ESI & FSSAI — while owners hold PIN approval.",
      { x: 0.58, y: 3.12, w: 5.6, h: 0.98, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 12.8, color: K.muted }
    );

    [
      ["7 Lyzr Agents", "Router/OCR/Rules/Inbox + TS core", K.cyan],
      ["Dual-Pass OCR", "10.6s p50 / 12.0s p95", K.emerald],
      ["48 Rules + FTS", "768-d vector & FTS fallback", K.amber],
      ["Append-Only DB", "Trigger-locked audit trail", K.coral],
    ].forEach(([h, d, c], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const px = 0.58 + col * 2.88, py = 4.38 + row * 1.04;
      addGlowCard(s, { x: px, y: py, w: 2.74, h: 0.9, topColor: c });
      s.addText(h, { x: px + 0.16, y: py + 0.14, w: 2.42, h: 0.3, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 11.8, bold: true, color: c });
      s.addText(d, { x: px + 0.16, y: py + 0.46, w: 2.42, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 10.6, color: K.muted });
    });

    addFramedShot(s, {
      x: 6.48, y: 0.72, w: 6.27,
      shotName: "story_mode",
      label: "Vijaya Precision Works · End-to-End Field Simulation",
      caption: "Live EN/HI/KN desktop, chat & voice flow at lekhaai.xyz",
      dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.cyan, fontFace: K.bodyFont,
    });
  }

  // S2 — PROBLEM TELEMETRY (28pt monospace KPIs + Severity bars)
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "01 · PROBLEM TELEMETRY", title: "Why 6.3 Cr MSMEs suffer ₹2.54L+ GST & nil-return penalty blindness", slideNum: 2 });
    s.addNotes("Quantify the problem cleanly with the real Dec ₹20k FSSAI zero-income trap + GST statutes.");

    const cards = [
      ["₹20,000", "Zero-Income FSSAI Trap (Dec)", "MSME assumed ₹0 income/expenses needed zero filing; missed May 31 D-1 (₹100/d) until Dec penalty.", 0.8, K.emerald],
      ["₹54,000", "Supplier ITC Freeze (s.16(2)(aa))", "Vendors skipping GSTR-1 lock buyer cash credit under Rule 36(4) with zero warning.", 0.85, K.coral],
      ["₹1,80,000", "Highway Detention Risk (s.129)", "Missed 8h Part-B window triggers 200% fine; >180d docs blocked from EWB creation.", 0.95, K.amber],
      ["18h → 1.5h", "Mail, Voice & TDS/PF Flood", "TDS Form 138/140 (₹200/d), PF/ESI, TRACES alerts & blurred s.17(5) bills buried daily.", 0.88, K.cyan],
    ];
    cards.forEach(([num, h, d, fillPct, c], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = 0.58 + col * 6.22, cy = 1.24 + row * 2.12;
      addGlowCard(s, { x: cx, y: cy, w: 5.95, h: 1.94, topColor: c });
      s.addText(num, { x: cx + 0.24, y: cy + 0.18, w: 2.25, h: 0.46, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 22, bold: true, color: c });
      s.addText(h, { x: cx + 2.55, y: cy + 0.22, w: 3.16, h: 0.36, isTextBox: true, margin: 0, wrap: true, fontFace: K.headFont, fontSize: 13.5, bold: true, color: K.white });
      s.addText(d, { x: cx + 0.24, y: cy + 0.76, w: 5.45, h: 0.7, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.4, color: K.muted });
      s.addShape("rect", { x: cx + 0.24, y: cy + 1.62, w: 5.45, h: 0.08, fill: { color: "1E293B" }, line: { type: "none" } });
      s.addShape("rect", { x: cx + 0.24, y: cy + 1.62, w: +(5.45 * fillPct).toFixed(2), h: 0.08, fill: { color: c }, line: { type: "none" } });
    });

    addGlowCard(s, { x: 0.58, y: 5.6, w: 12.17, h: 1.2, topColor: K.cyan, fill: K.card2 });
    s.addText("Architectural Mandate: Keep LLMs strictly inside perception & explanation — isolate EVERY rupee, deadline & audit event inside pure TypeScript + PostgreSQL.", {
      x: 0.86, y: 5.76, w: 11.6, h: 0.88, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: K.bodyFont, fontSize: 12, bold: true, color: K.white,
    });
  }

  // S3 — TRUST BOUNDARY SWIMLANE DIAGRAM + BHARAT FAILURE RECOVERY STRIP
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "02 · TRUST BOUNDARY SWIMLANE", title: "Strict trust boundary separates bounded AI from exact ledger code", slideNum: 3 });
    s.addNotes("Swimlane diagram with explicit red Trust Boundary + 4 horizontal Bharat network fault recovery rails.");

    const arrowCyan = await iconImg("LuArrowRight", K.cyan);

    // Zone 1: Edge
    addGlowCard(s, { x: 0.58, y: 1.62, w: 3.1, h: 3.22, topColor: K.dim });
    s.addText("ZONE 1 · NOISY EDGE", { x: 0.76, y: 1.78, w: 2.74, h: 0.26, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 10.5, bold: true, color: K.dim });
    s.addText("• Photo, PDF, IMAP Mail\n• Saaras v4 STT (EN/HI/KN)\n• Webhook Idempotency\n• Regex Menu Fast-Path", {
      x: 0.76, y: 2.16, w: 2.74, h: 2.45, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.4, color: K.muted,
    });
    s.addImage({ data: arrowCyan, x: 3.74, y: 3.1, w: 0.24, h: 0.24 });

    // Zone 2: Bounded AI
    addGlowCard(s, { x: 4.04, y: 1.62, w: 3.85, h: 3.22, topColor: K.cyan });
    s.addText("ZONE 2 · BOUNDED AI (7 LYZR AGENTS)", { x: 4.22, y: 1.78, w: 3.5, h: 0.26, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 10.5, bold: true, color: K.cyan });
    s.addText("• 7 bounded Lyzr AI agents\n• Credit/Trucks/Returns in pure TS\n• Direct PDF vision + Gemini fallback\n• Structured JSON extraction ONLY", {
      x: 4.22, y: 2.16, w: 3.5, h: 2.45, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.4, color: K.white,
    });

    // Red Dashed Vertical TRUST BOUNDARY + clear top badge
    addPill(s, { x: 6.8, y: 1.18, w: 2.65, h: 0.34, text: "TRUST BOUNDARY · 0 AI MATH", fill: K.coralSoft, color: K.coral, fontSize: 9.8, border: K.coral });
    s.addShape("line", { x: 8.12, y: 1.56, w: 0, h: 3.35, line: { color: K.coral, width: 2, dashType: "dash" } });

    // Zone 3: Deterministic Core
    addGlowCard(s, { x: 8.36, y: 1.62, w: 4.39, h: 3.22, topColor: K.emerald });
    s.addText("ZONE 3 · DETERMINISTIC CORE", { x: 8.54, y: 1.78, w: 4.0, h: 0.26, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 10.5, bold: true, color: K.emerald });
    s.addText("• Integer-paise Rule 88A set-off math\n• s.17(5), s.16(2)(aa) & >180d checks\n• Scrypt PIN + HMAC 12h kiosk grant\n• Append-only DB audit triggers", {
      x: 8.54, y: 2.16, w: 4.0, h: 2.45, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.4, color: K.white,
    });

    // Bharat Fault Recovery Strip
    const faults = [
      ["Offline Shop", "Scoped IndexedDB queue → FIFO sync on reconnect", K.cyan],
      ["Flaky Telecom", "Outbox 5m retry → 3-fail WA/TG auto-failover", K.emerald],
      ["Model Timeout", "25s SLA → ordered multi-model fallback", K.amber],
      ["Portal Down", "Signed 3B stays queued → auto-completes later", K.coral],
    ];
    faults.forEach(([h, d, c], i) => {
      const fx = 0.58 + i * 3.09;
      addGlowCard(s, { x: fx, y: 5.04, w: 2.91, h: 1.76, topColor: c, fill: K.card2 });
      s.addText(h, { x: fx + 0.16, y: 5.2, w: 2.59, h: 0.3, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 11.2, bold: true, color: c });
      s.addText(d, { x: fx + 0.16, y: 5.56, w: 2.59, h: 1.05, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11, color: K.muted });
    });
  }

  // S4 — DUAL-PASS VISION STATE MACHINE + ZOOMED BILL REGISTER
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "03 · VISION STATE MACHINE", title: "Parallel Reader/Verifier passes eliminate hallucinated invoice edits", slideNum: 4 });
    s.addNotes("Show zoomed bills crop alongside the exact dual-pass state transition machine.");

    addFramedShot(s, {
      x: 0.58, y: 1.24, w: 5.9,
      shotName: "crop_bills",
      label: "Flagged Receipts · Inline Web Field Override Ready",
      caption: "Parallel Intake + Verifier saves ~4–6s; 10.6s p50 / 12.0s p95",
      dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.cyan, fontFace: K.bodyFont,
    });

    addGlowCard(s, { x: 6.72, y: 1.24, w: 6.03, h: 5.56, topColor: K.amber });
    s.addText("Conflict Resolution State Machine", { x: 6.98, y: 1.44, w: 5.5, h: 0.36, isTextBox: true, margin: 0, fontFace: K.headFont, fontSize: 15.5, bold: true, color: K.amber });

    [
      ["PASS 1 · READER", "Extracts bill JSON cleanly; blurred char forces null instead of guessing.", K.cyan],
      ["PASS 2 · PARALLEL VERIFIER", "Cross-checks 9 high-risk key fields alongside Line Cleanup pass.", K.emerald],
      ["IDENTITY MISMATCH → needs_info", "Hard-nulls ambiguous invoice_no, date, GSTIN, or total for owner input.", K.coral],
      ["TAX MISMATCH → inline edit", "Raises second_read warning so owners verify CGST/SGST splits cleanly.", K.amber],
    ].forEach(([pill, d, c], i) => {
      const py = 1.98 + i * 1.18;
      addPill(s, { x: 6.98, y: py, w: 3.15, h: 0.34, text: pill, fill: K.card2, color: c, fontSize: 10, border: c });
      s.addText(d, { x: 6.98, y: py + 0.4, w: 5.5, h: 0.64, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.2, color: K.muted });
    });
  }

  // S5 — 3-BAND HYBRID RAG PIPELINE + ESCALATION TREE
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "04 · GROUNDED RAG & ROUTING", title: "48 statutes, FTS fallback & deterministic domain-split router", slideNum: 5 });
    s.addNotes("Developer walkthrough of RAG grounding + domain routing.");

    addGlowCard(s, { x: 0.58, y: 1.24, w: 5.85, h: 5.56, topColor: K.cyan });
    s.addText("Hybrid Law Retrieval Pipeline (k = 6)", { x: 0.84, y: 1.46, w: 5.3, h: 0.36, isTextBox: true, margin: 0, fontFace: K.headFont, fontSize: 15.5, bold: true, color: K.cyan });
    [
      ["1. 48 Dated Legal Statutes", "Covers CGST/IGST, ITC s.17(5), >180d EWB limit, DRC-01B/C, FSSAI Form D1, Udyam, Shops Act & Fire/Pollution NOC."],
      ["2. Vector + Sanitized FTS Fallback", "Runs 768-dim cosine similarity with automatic sanitized full-text ranking (title > body) on degradation."],
      ["3. Top-K Citation Verification Gate", "If agent cited codes fall outside top-k retrieved context, certainty downgrades cleanly instead of hallucinating."],
    ].forEach(([rh, rd], i) => {
      const ry = 2.02 + i * 1.54;
      addCard(s, { x: 0.84, y: ry, w: 5.33, h: 1.34, fill: K.card2, border: K.border, radius: 0.08 });
      s.addText(rh, { x: 1.04, y: ry + 0.14, w: 4.93, h: 0.3, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 11.5, bold: true, color: K.cyan });
      s.addText(rd, { x: 1.04, y: ry + 0.48, w: 4.93, h: 0.74, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11, color: K.muted });
    });

    addGlowCard(s, { x: 6.75, y: 1.24, w: 6.0, h: 5.56, topColor: K.emerald });
    s.addText("Deterministic Domain Escalation Tree", { x: 7.0, y: 1.46, w: 5.5, h: 0.36, isTextBox: true, margin: 0, fontFace: K.headFont, fontSize: 15.5, bold: true, color: K.emerald });
    [
      ["Qualified CA Advisory Fallback", "Out-of-library questions set sure: false and recommend checking with a qualified CA.", K.cyanSoft, K.cyan],
      ["Licensing & Food Rules → Regulator Portal", "Zero nuisance CA escalation: cites 48 laws or links foscos.fssai.gov.in, labour.gov.in & nsws.gov.in.", K.emeraldSoft, K.emerald],
      ["Out-of-Scope Queries → Honest Refusal", "Refuses cleanly without fabricating statutory advice.", K.amberSoft, K.amber],
    ].forEach(([h, d, bg, c], i) => {
      const ry = 2.02 + i * 1.54;
      addCard(s, { x: 7.0, y: ry, w: 5.5, h: 1.34, fill: bg, border: c, radius: 0.08 });
      s.addText(h, { x: 7.2, y: ry + 0.14, w: 5.1, h: 0.3, isTextBox: true, margin: 0, fontFace: K.bodyFont, fontSize: 11.8, bold: true, color: c });
      s.addText(d, { x: 7.2, y: ry + 0.48, w: 5.1, h: 0.74, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11, color: K.white });
    });
  }

  // S6 — SECURITY DATA-FLOW DIAGRAM + ZOOMED INBOX UI (Breaks twin UIs!)
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "05 · MAIL SECURITY & CALENDAR", title: "Zero-trust email sanitization pipeline + 33 statutory obligations", slideNum: 6 });
    s.addNotes("Distinct security data-flow architecture left paired with zoomed Mail Inbox right.");

    addGlowCard(s, { x: 0.58, y: 1.24, w: 5.65, h: 5.56, topColor: K.emerald });
    s.addText("Inbox Security Data Flow", { x: 0.84, y: 1.44, w: 5.15, h: 0.34, isTextBox: true, margin: 0, fontFace: K.headFont, fontSize: 15, bold: true, color: K.emerald });
    [
      ["1. Forwarded Mail", "Ingests EPFO, TRACES, FSSAI & Municipal mail safely.", K.dim],
      ["2. Pre-AI Privacy Wipe", "Detects OTPs & non-compliance promos → wipes bodyText before any AI call.", K.coral],
      ["3. Prompt-Injection Firewall", "Strict Zod schema + statute code allowlist + date regex blocks rogue actions.", K.amber],
      ["4. Auto-Close & Nil-Return Safety", "Proof mail closes open obligations; tracks even ₹0 nil-return D-1 & custom tasks.", K.cyan],
    ].forEach(([h, d, c], i) => {
      const sy = 1.98 + i * 1.18;
      addCard(s, { x: 0.84, y: sy, w: 5.13, h: 1.0, fill: K.card2, border: c, radius: 0.08 });
      s.addText(h, { x: 1.02, y: sy + 0.1, w: 4.77, h: 0.28, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 11, bold: true, color: c });
      s.addText(d, { x: 1.02, y: sy + 0.4, w: 4.77, h: 0.5, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 10.8, color: K.white });
    });

    addFramedShot(s, {
      x: 6.48, y: 1.24, w: 6.27,
      shotName: "crop_inbox",
      label: "Privacy-Hardened Compliance Mail Triage",
      caption: "Also includes unified statutory radar & global Pause Alerts switch",
      dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.cyan, fontFace: K.bodyFont,
    });
  }

  // S7 — 3 HORIZONTAL FINTECH GUARD ROWS (Breaks 3-column card clone!)
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "06 · DETERMINISTIC RUPEE GUARDS", title: "Pure-code credit, highway & PIN guards before cash leaves shop", slideNum: 7 });
    s.addNotes("Three sleek horizontal engineering rows: cropped UI | pure rule | rupee stake.");

    const guards = [
      ["crop_credit", "HOLD: missingIn2B(bill) → s.16(2)(aa)", "Puts Hosur Castings (₹54,000) in Keep Pending + drafts chase + DRC-01C match.", "₹54,000 Saved", K.emerald],
      ["crop_trucks", "BLOCK: docAge > 180d || partB < 8h", "Enforces Jan 2025 GSTN >180d lock + Rule 138(10) Part-B alert against s.129(1).", "₹1,80,000 Saved", K.coral],
      ["crop_return", "GATE: signReturnWithPin(PIN) != autoFile", "Displays Table 3.1(a), 4A & s.17(5) blocked splits; queues safely if portal drops.", "0 Auto-Filings", K.cyan],
    ];
    guards.forEach(([shot, code, desc, stat, c], i) => {
      const gy = 1.24 + i * 1.88;
      addGlowCard(s, { x: 0.58, y: gy, w: 12.17, h: 1.72, topColor: c });
      addCard(s, { x: 0.72, y: gy + 0.14, w: 2.38, h: 1.46, fill: "050812", border: K.border, radius: 0.06 });
      s.addImage({ data: shotImg(shot), x: 0.76, y: gy + 0.17, w: 2.3, h: 1.4 });
      s.addText(code, { x: 3.3, y: gy + 0.22, w: 6.3, h: 0.34, isTextBox: true, margin: 0, fontFace: K.monoFont, fontSize: 12.2, bold: true, color: c });
      s.addText(desc, { x: 3.3, y: gy + 0.64, w: 6.3, h: 0.88, isTextBox: true, margin: 0, wrap: true, fontFace: K.bodyFont, fontSize: 11.8, color: K.muted });
      addCard(s, { x: 9.8, y: gy + 0.28, w: 2.75, h: 1.16, fill: K.card2, border: c, radius: 0.08 });
      s.addText(stat, { x: 9.88, y: gy + 0.34, w: 2.59, h: 1.04, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: K.monoFont, fontSize: 17, bold: true, color: c });
    });
  }

  // S8 — MULTI-ROLE ISOLATION & KIOSK PIN ATTRIBUTION
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "07 · ROLE ISOLATION & ATTRIBUTION", title: "Canteen FSSAI Demo & Assisted Kiosk behind dual-actor audit context", slideNum: 8 });
    s.addNotes("Show how CA workbench and JanAI Kiosk maintain separate UX & HMAC/PIN security boundaries.");

    addFramedShot(s, { x: 0.58, y: 1.24, w: 6.0, shotName: "owner_compliance", label: "Annapoorna Canteen & MSME Pack Export", caption: "₹20k FSSAI D-1 protection, 2026 IMS Inbox & 1-click Tally/Excel/JSON CA Pack", dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.cyan, fontFace: K.bodyFont });
    addFramedShot(s, { x: 6.75, y: 1.24, w: 6.0, shotName: "janai_kiosk", label: "JanAI Café High-Contrast Assisted Kiosk", caption: "12h HMAC kiosk pass + 5-try / 15-min lockout + Bulbul v4 voice", dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.amber, fontFace: K.bodyFont });

    addGlowCard(s, { x: 0.58, y: 5.52, w: 12.17, h: 1.28, topColor: K.cyan });
    s.addText("Attribution & Identity Invariant: Every kiosk action records both operator identity + owner PIN consent timestamp inside append-only Postgres audit triggers, blocking silent mutations.", {
      x: 0.84, y: 5.68, w: 11.65, h: 0.96, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: K.bodyFont, fontSize: 11.6, color: K.white,
    });
  }

  // S9 — UNCRAMPED VERIFICATION, MARGIN WATERFALL & MOAT
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "08 · BENCHMARKS, MOAT & ECONOMICS", title: "6/6 gauntlet, 30/30 GST + 16/16 Non-GST & 86.5% direct GM", slideNum: 9 });
    s.addNotes("Uncramped 2-column closing evidence before live sandbox.");

    addFramedShot(s, { x: 0.58, y: 1.22, w: 4.8, shotName: "crop_evals", label: "Automated Persisted Eval Ledger", caption: "100% 10-bill sample (12s p95) · 50/50 keys · 113+9 tests", dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.emerald, fontFace: K.bodyFont });

    addMarginWaterfall(s, {
      x: 5.64, y: 1.22, w: 7.11, h: 2.42,
      cAi: K.coral, cInfra: K.amber, cMargin: K.emerald,
      fontFace: K.bodyFont, titleColor: K.white, textColor: K.white, mutedColor: K.dim,
      bgCard: K.card, borderColor: K.border,
    });

    addGlowCard(s, { x: 5.64, y: 3.78, w: 7.11, h: 1.4, topColor: K.cyan });
    s.addText("vs Incumbents: Tally/Vyapar require manual typing; ClearTax skips informal voice/mail chaos; Generic AI bots fail tax math & punt FSSAI to CAs.", {
      x: 5.86, y: 3.92, w: 6.66, h: 1.12, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: K.bodyFont, fontSize: 11.4, color: K.muted,
    });

    addGlowCard(s, { x: 0.58, y: 5.36, w: 12.17, h: 1.44, topColor: K.emerald });
    s.addText("Direct-to-MSME Pricing & Scope: Free ₹0/mo (10 bills) & Pro ₹400/mo (₹350/mo yearly, strictly unlimited). Live in prod: OCR, 8+ calendars, mail inbox, GSTR-2B match, XLSX/ZIP & audit log; labelled mock GST ARN & WhatsApp Cloud.", {
      x: 0.84, y: 5.52, w: 11.65, h: 1.12, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: K.bodyFont, fontSize: 11, color: K.white,
    });
  }

  // S10 — FLUSH LIVE CHALLENGE QR
  {
    const s = pres.addSlide();
    addKeynoteChrome(s, { kicker: "09 · LIVE DEMO ACCESS", title: "Scan to challenge Lekha AI live on lekhaai.xyz", slideNum: 10 });
    s.addNotes("Final interactive challenge cleanly above PIN bar.");

    addFramedShot(s, {
      x: 0.58, y: 1.22, w: 7.42,
      shotName: "try_chat",
      label: "Interactive Web, Voice & Telegram Desk",
      dark: true, frameFill: K.card, barFill: "050812", border: K.border, labelColor: K.cyan, radius: 0.08, fontFace: K.bodyFont,
    });

    addGlowCard(s, { x: 0.58, y: 6.32, w: 7.42, h: 0.54, topColor: K.amber });
    s.addText("Unified Demo PIN: 2468 · Direct MSME, Canteen & JanAI · EN / HI / KN", { x: 0.78, y: 6.38, w: 7.02, h: 0.42, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: K.monoFont, fontSize: 11, bold: true, color: K.amber });

    await addQrAccessCard(s, {
      x: 8.32, y: 1.22, w: 4.43, h: 5.64,
      bannerFill: K.cyan, bannerTextColor: "061326",
      title: "Judge Live Challenge",
      sublines: "Upload a receipt or ask:\n'When is FSSAI Form D1 due?'\nTeam wrapchiktech · Thank you!",
      accentColor: "0F1F3D",
      fontFace: K.bodyFont, headFont: K.headFont,
    });
  }

  return saveDeckFile(pres, "05_Midnight_Tech_Keynote_Deck.pptx", {
    name: "Lekha AI Midnight Keynote",
    headFontFace: K.headFont,
    bodyFontFace: K.bodyFont,
    colors: { dk1: K.white, lt1: K.bg, dk2: K.muted, lt2: K.card, accent1: K.cyan, accent2: K.emerald, accent3: K.coral, accent4: K.amber, accent5: K.cyanSoft, accent6: K.card2, hlink: K.cyan, folHlink: K.dim },
  });
}
