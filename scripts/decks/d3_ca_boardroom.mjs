/**
 * Deck 3: Executive Navy & Trust Emerald — CA Advisory Practice Edition (10 Slides)
 * Visual System: Deep Navy (#0F1F3D), Ice Slate (#F3F6FB), Cobalt (#1D4ED8), Emerald (#047857)
 * Layout: Boardroom Top-KPI Hero, Formatted Table 4A/4B(1) Ledger Split, 60/40 Asymmetry,
 * Stacked Margin Waterfall, Clean >= 10.8pt Projector Typography.
 */
import {
  pptxgen, iconImg, addCard, addPill, addWordmark, addFramedShot,
  addQrAccessCard, addMarginWaterfall, addHoursReductionBar, saveDeckFile, URL_DISPLAY,
} from "./deck-helpers.mjs";

const N = {
  navy: "0F1F3D",
  navyCard: "172D55",
  slateBg: "F3F6FB",
  white: "FFFFFF",
  cobalt: "1D4ED8",
  cobaltSoft: "DBEAFE",
  emerald: "047857",
  emeraldSoft: "D1FAE5",
  emeraldBright: "10B981",
  crimson: "B91C1C",
  crimsonSoft: "FEE2E2",
  amber: "B45309",
  amberSoft: "FEF3C7",
  ink: "0F1F3D",
  ink2: "334155",
  muted: "526075",
  mutedDark: "CBD5E1",
  border: "D0DCEB",
  borderDark: "2D4A7C",
  headFont: "DejaVu Serif",
  bodyFont: "Noto Sans",
};

function addNavyChrome(slide, { kicker, title, dark = false, slideNum, total = 10 }) {
  slide.background = { color: dark ? N.navy : N.slateBg };
  slide.addShape("rect", { x: 0.58, y: 0.27, w: 0.36, h: 0.2, fill: { color: dark ? N.emeraldBright : N.cobalt }, line: { type: "none" } });
  slide.addText(kicker, { x: 1.04, y: 0.24, w: 9.8, h: 0.24, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 10.5, bold: true, charSpacing: 1.1, color: dark ? N.emeraldBright : N.cobalt });
  slide.addText(title, { x: 0.58, y: 0.52, w: 12.17, h: 0.52, isTextBox: true, margin: 0, wrap: true, fontFace: N.headFont, fontSize: 20, bold: true, color: dark ? N.white : N.ink });

  slide.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: dark ? N.borderDark : N.border, width: 0.75 } });
  slide.addText(`Lekha AI · Direct MSME Compliance & Statutory Protection · ${URL_DISPLAY}`, { x: 0.58, y: 7.09, w: 10.2, h: 0.28, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 10, color: dark ? N.mutedDark : N.muted });
  slide.addText(`${slideNum} / ${total}`, { x: 11.45, y: 7.09, w: 1.3, h: 0.28, isTextBox: true, margin: 0, align: "right", fontFace: N.bodyFont, fontSize: 10, bold: true, color: dark ? N.emeraldBright : N.cobalt });
}

function addRailSheet(slide, { x, y, w, h, railColor, fill = N.white, border = N.border }) {
  addCard(slide, { x, y, w, h, fill, border, radius: 0.03 });
  slide.addShape("rect", { x, y: y + 0.02, w: 0.075, h: h - 0.04, fill: { color: railColor }, line: { type: "none" } });
}

export async function buildDeck3NavyCA() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha AI";
  pres.title = "Lekha AI — CA Advisory & Audit Executive Deck";

  // S1 — EXECUTIVE BOARDROOM COVER (Distinct top KPI strip layout)
  {
    const s = pres.addSlide();
    s.background = { color: N.navy };
    s.addNotes("CA Advisory lens: double practice capacity without hiring while guaranteeing audit-grade ledger accuracy.");
    await addWordmark(s, { x: 0.58, y: 0.36, logoSize: 0.46, onDark: true, fontFace: N.headFont, fontSize: 20, textColor: N.white });
    addPill(s, { x: 2.95, y: 0.42, w: 3.55, h: 0.34, text: "TECH4BHARAT PS 3.1 · WRAPCHIKTECH", fill: N.navyCard, color: N.emeraldBright, fontSize: 10, border: N.borderDark });
    s.addText(URL_DISPLAY, { x: 10.6, y: 0.42, w: 2.15, h: 0.34, isTextBox: true, margin: 0, align: "right", valign: "middle", fontFace: "DejaVu Sans Mono", fontSize: 12, bold: true, color: N.emeraldBright });

    // Top Executive Ribbon (distinct from Decks 1, 2, 4, 5)
    const ribbon = [
      ["200+ Client Scale", "Worst-first risk ranking"],
      ["₹2,34,000+ Guard", "ITC hold + s.129 road fine"],
      ["0 LLM Arithmetic", "Table 3.1(a)/4A/4B(1)"],
      ["Tally XLSX & ZIP", "Audit-ready Scrutiny packs"],
    ];
    ribbon.forEach(([h, d], i) => {
      const rx = 0.58 + i * 3.09;
      addRailSheet(s, { x: rx, y: 1.02, w: 2.91, h: 0.92, railColor: N.emeraldBright, fill: N.navyCard, border: N.borderDark });
      s.addText(h, { x: rx + 0.16, y: 1.12, w: 2.62, h: 0.3, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 12.2, bold: true, color: N.emeraldBright });
      s.addText(d, { x: rx + 0.16, y: 1.44, w: 2.62, h: 0.36, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 10.5, color: N.mutedDark });
    });

    s.addText(
      [
        { text: "Scale Advisory Capacity ", options: { color: N.white, breakLine: true } },
        { text: "Without Month-End Chaos.", options: { color: N.emeraldBright } },
      ],
      { x: 0.58, y: 2.34, w: 5.75, h: 1.48, isTextBox: true, margin: 0, wrap: true, fontFace: N.headFont, fontSize: 28, bold: true }
    );
    s.addText(
      "Clients collect clean GST, IT, TDS Form 138/140, PF/ESI & FSSAI data daily in EN / HI / KN — so your firm stops chasing blurred bill photos on the 19th.",
      { x: 0.58, y: 3.94, w: 5.65, h: 1.12, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 12.6, color: N.mutedDark }
    );
    addRailSheet(s, { x: 0.58, y: 5.34, w: 5.65, h: 1.18, railColor: N.cobalt, fill: N.navyCard, border: N.borderDark });
    s.addText("Smart Escalation Protection: Only genuine GST/tax judgements enter your CA queue — food & labour queries link directly to FoSCoS / statutory portals.", {
      x: 0.78, y: 5.46, w: 5.25, h: 0.94, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: N.bodyFont, fontSize: 11.2, color: N.white,
    });

    addFramedShot(s, {
      x: 6.48, y: 2.24, w: 6.27,
      shotName: "owner_compliance",
      label: "Vijaya Precision Works · Reconciled ₹8.31L Sales / ₹52,524 Safe ITC",
      caption: "Priority triage across client filings, credit at risk & notices",
      dark: true, frameFill: N.navyCard, barFill: "0A162C", border: N.borderDark, labelColor: N.emeraldBright, radius: 0.04, fontFace: N.bodyFont,
    });
  }

  // S2 — CLIENT EXPOSURE vs PRACTICE WORKFLOW
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "THE CA FIRM & CLIENT REALITY", title: "Why clients flood CAs on the 19th while penalties compound", slideNum: 2 });
    s.addNotes("Numbered audit comparison between client leakage and clean upstream capture.");

    addRailSheet(s, { x: 0.58, y: 1.24, w: 5.85, h: 5.56, railColor: N.crimson });
    s.addText("Client Leakage Points (₹2,54,000+ Real Risk)", { x: 0.84, y: 1.42, w: 5.4, h: 0.36, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 14.5, bold: true, color: N.crimson });
    [
      ["01 · ₹20,000 Zero-Income FSSAI Fine", "Owner assumed ₹0 sales meant no May 31 D-1 filing → ₹100/d penalty hit in Dec."],
      ["02 · ₹54,000 ITC Freeze", "Vendor skips GSTR-1: s.16(2)(aa) & Rule 36(4) bar buyer cash credit."],
      ["03 · ₹1,80,000 Highway Fine", "Lapsed 8h Part-B window triggers 200% s.129(1) detention penalty."],
      ["04 · Buried TDS/PF/ESI & s.17(5) Traps", "TDS Form 138/140 (₹200/d), PF/ESI, s.43B(h) & catering credit gaps missed."],
    ].forEach(([h, d], i) => {
      const cy = 2.0 + i * 1.18;
      s.addText(h, { x: 0.84, y: cy, w: 5.35, h: 0.3, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 12.6, bold: true, color: N.ink });
      s.addText(d, { x: 0.84, y: cy + 0.32, w: 5.35, h: 0.64, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.4, color: N.ink2 });
      if (i < 3) s.addShape("line", { x: 0.84, y: cy + 1.06, w: 5.35, h: 0, line: { color: N.border, width: 0.6 } });
    });

    addRailSheet(s, { x: 6.9, y: 1.24, w: 5.85, h: 5.56, railColor: N.emerald });
    s.addText("How Lekha AI Protects Clients Upstream", { x: 7.16, y: 1.42, w: 5.4, h: 0.36, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 14.5, bold: true, color: N.emerald });
    [
      ["01 · Nil-Return & Statutory Calendar", "6 onboarding questions track FSSAI D-1 (even at ₹0 sales), TDS, PF/ESI & mail."],
      ["02 · Daily Voice, Photo & IMAP Capture", "Owners snap bills or speak EN / HI / KN; ambiguous fields ask, never guess."],
      ["03 · DRC-01C & s.43B(h) Pre-Check", "Auto-maps ₹30.8k notice gap down to ₹10.8k net DRC-03 before filing."],
      ["04 · Tally-Ready XLSX & Scrutiny ZIP", "Structured registers & s.17(5) CSVs arrive clean inside the CA Console."],
    ].forEach(([h, d], i) => {
      const cy = 2.0 + i * 1.18;
      s.addText(h, { x: 7.16, y: cy, w: 5.35, h: 0.3, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 12.6, bold: true, color: N.ink });
      s.addText(d, { x: 7.16, y: cy + 0.32, w: 5.35, h: 0.64, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.4, color: N.ink2 });
      if (i < 3) s.addShape("line", { x: 7.16, y: cy + 1.06, w: 5.35, h: 0, line: { color: N.border, width: 0.6 } });
    });
  }

  // S3 — GOVERNANCE ACROSS THREE WORKSPACES
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "CONTROL ARCHITECTURE", title: "Strict separation across Owners, CA Firms & Assisted Kiosks", slideNum: 3 });
    s.addNotes("Clear role boundaries prevent unverified operator actions.");

    const roles = [
      { shot: "crop_bills", label: "Owner · Bill Flags & Inline Edit", rail: N.amber, t: "Shop Owner Desk", d: "Action queue, manual bill override & 4-digit PIN monthly sign-off.", badge: "Demo PIN 2468 · Clean Auto-Save" },
      { shot: "crop_return", label: "Owner · Return Summary & PIN", rail: N.cobalt, t: "Audit-Ready 3B Draft", d: "Deterministic Table 3.1(a), 4A & s.17(5) blocked splits verified upfront.", badge: "3-Try Chat Abort · Portal Outage Retry" },
      { shot: "janai_kiosk", label: "JanAI · Voice Assisted Kiosk", rail: N.emerald, t: "Community Kiosk", d: "Operator scans bills; non-smartphone owner hears voice & approves by PIN.", badge: "5-Try / 15-Min Lockout Protection" },
    ];
    roles.forEach((r, i) => {
      const rx = 0.58 + i * 4.14;
      addRailSheet(s, { x: rx, y: 1.24, w: 3.89, h: 5.56, railColor: r.rail });
      addFramedShot(s, { x: rx + 0.16, y: 1.4, w: 3.59, shotName: r.shot, label: r.label, radius: 0.04, border: N.border, fontFace: N.bodyFont });
      s.addText(r.t, { x: rx + 0.2, y: 4.18, w: 3.5, h: 0.34, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 14, bold: true, color: N.ink });
      s.addText(r.d, { x: rx + 0.2, y: 4.58, w: 3.5, h: 1.32, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.4, color: N.ink2 });
      addPill(s, { x: rx + 0.2, y: 6.12, w: 3.48, h: 0.44, text: r.badge, fill: N.slateBg, color: r.rail, fontSize: 10.2, border: N.border });
    });
  }

  // S4 — STRUCTURED LEDGER SPLIT: TABLE 4A / HELD ITC / BLOCKED 17(5) + CREDIT SCREEN
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "ITC RECONCILIATION & BOOK INTEGRITY", title: "Formatted Table 4A / s.16(2)(aa) / s.17(5) controls before filing", slideNum: 4 });
    s.addNotes("Distinct visual composition: formatted Indian GST ledger card left paired with zoomed Credit Guard right.");

    addRailSheet(s, { x: 0.58, y: 1.24, w: 5.55, h: 5.56, railColor: N.emerald });
    s.addText("November Audit Snapshot (Peenya Demo)", { x: 0.84, y: 1.44, w: 5.05, h: 0.34, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 14.5, bold: true, color: N.ink });

    const rows = [
      ["Eligible Table 4A Credit", "₹52,524", "Matched to filed 2B suppliers", N.emeraldSoft, N.emerald],
      ["Held u/s 16(2)(aa) & R.36(4)", "₹54,000", "Hosur Castings missing from 2B", N.crimsonSoft, N.crimson],
      ["Blocked s.17(5) (4B(1)/4D)", "₹3,825", "Auto-held food/catering bills", N.amberSoft, N.amber],
      ["DRC-01C Variance Explained", "₹20k / ₹30.8k", "Net DRC-03 reduced to ₹10,800", N.cobaltSoft, N.cobalt],
    ];
    rows.forEach(([lbl, amt, sub, bg, fg], i) => {
      const ry = 1.98 + i * 1.15;
      addCard(s, { x: 0.84, y: ry, w: 5.05, h: 0.98, fill: bg, border: N.border, radius: 0.04 });
      s.addText(lbl, { x: 1.0, y: ry + 0.12, w: 2.85, h: 0.28, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 11.2, bold: true, color: N.ink });
      s.addText(amt, { x: 3.92, y: ry + 0.12, w: 1.8, h: 0.32, isTextBox: true, margin: 0, align: "right", fontFace: N.headFont, fontSize: 14.5, bold: true, color: fg });
      s.addText(sub, { x: 1.0, y: ry + 0.48, w: 4.72, h: 0.36, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 10.6, color: N.ink2 });
    });

    addFramedShot(s, {
      x: 6.38, y: 1.24, w: 6.37,
      shotName: "crop_credit",
      label: "GSTR-2B Credit Health · Hosur Castings Vendor Hold",
      caption: "Also tracks IMS 14th deemed-acceptance & exports blocked_credit_17_5.csv",
      border: N.border, radius: 0.04, fontFace: N.bodyFont,
    });
  }

  // S5 — 60/40 ASYMMETRIC: TOTAL STATUTORY COMPLIANCE + MAIL HARDENING
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "TOTAL STATUTORY COVERAGE", title: "33 statutory deadlines + zero-trust inbox triage for tax mail", slideNum: 5 });
    s.addNotes("60/40 split showing the statutory compliance schedule large left and mail security cards right.");

    addFramedShot(s, {
      x: 0.58, y: 1.24, w: 7.4,
      shotName: "crop_compliance",
      label: "Compliance Radar · GST, TDS, PF/ESI, FSSAI & KSPCB",
      caption: "Tracks s.43B(h) 45-day MSME pay, custom tasks & Pause Alerts toggle",
      border: N.border, radius: 0.04, fontFace: N.bodyFont,
    });

    addRailSheet(s, { x: 8.2, y: 1.24, w: 4.55, h: 2.66, railColor: N.cobalt });
    s.addText("Proof Emails Auto-Close Obligations", { x: 8.44, y: 1.42, w: 4.1, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: N.headFont, fontSize: 13.5, bold: true, color: N.cobalt });
    s.addText("Forward EPFO receipts, TRACES shortfalls, or municipal certificates once — verified payment proofs automatically mark open obligations Done.", {
      x: 8.44, y: 1.84, w: 4.1, h: 1.85, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.4, color: N.ink2,
    });

    addRailSheet(s, { x: 8.2, y: 4.12, w: 4.55, h: 2.68, railColor: N.emerald });
    s.addText("Privacy & Prompt-Injection Defense", { x: 8.44, y: 4.3, w: 4.1, h: 0.34, isTextBox: true, margin: 0, wrap: true, fontFace: N.headFont, fontSize: 13.5, bold: true, color: N.emerald });
    s.addText("• OTPs & promos wiped on triage before AI inference\n• Strict Zod output schemas & rule allowlists block injection\n• Custom owner tasks persist cleanly on sync", {
      x: 8.44, y: 4.72, w: 4.1, h: 1.9, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.2, color: N.ink2,
    });
  }

  // S6 — ROAD GUARD + DOMAIN ESCALATION MATRIX
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "HIGHWAY SHIELD & CA BANDWIDTH", title: "Stops ₹1.8L road penalties & filters non-tax tickets out", slideNum: 6 });
    s.addNotes("Show zoomed Truck Shield alongside 3-tier Domain-Split Escalation.");

    addFramedShot(s, {
      x: 0.58, y: 1.24, w: 5.8,
      shotName: "crop_trucks",
      label: "Consignment Desk · >180d EWB Block & 8h Alert",
      caption: "Distinct from 1-yr s.143 job-work: halts >180d docs & ₹1.8L s.129(1) risk",
      border: N.border, radius: 0.04, fontFace: N.bodyFont,
    });

    addRailSheet(s, { x: 6.62, y: 1.24, w: 6.13, h: 5.56, railColor: N.cobalt });
    s.addText("Domain-Split Escalation Policy", { x: 6.88, y: 1.44, w: 5.6, h: 0.34, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 15, bold: true, color: N.ink });
    [
      ["Tax & GST Grey Areas", "Queue to Linked CA Console", "ITC eligibility disputes, reverse charge, TDS Form 138/140 rate questions.", N.cobaltSoft, N.cobalt],
      ["Licensing & Food Rules", "Cite Law or Link Regulator Portal", "48 sourced rules handle FSSAI Form D1 (₹100/d) or link foscos.fssai.gov.in / labour.gov.in.", N.emeraldSoft, N.emerald],
      ["Out-of-Scope Queries", "Strict Honest Refusal", "Citation verification blocks ungrounded law answers instead of guessing.", N.amberSoft, N.amber],
    ].forEach(([dom, dest, d, bg, fg], i) => {
      const dy = 1.98 + i * 1.56;
      addCard(s, { x: 6.88, y: dy, w: 5.6, h: 1.38, fill: bg, border: N.border, radius: 0.04 });
      s.addText(`${dom} → ${dest}`, { x: 7.08, y: dy + 0.14, w: 5.2, h: 0.3, isTextBox: true, margin: 0, fontFace: N.bodyFont, fontSize: 11.8, bold: true, color: fg });
      s.addText(d, { x: 7.08, y: dy + 0.5, w: 5.2, h: 0.76, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11, color: N.ink2 });
    });
  }

  // S7 — 4 ARCHITECTURAL GUARANTEES WITH ICON BADGES
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "TECHNICAL FOUNDATION", title: "Deterministic accounting core wrapped by bounded AI roles", slideNum: 7 });
    s.addNotes("Show developers & auditors exact code boundaries without leaking internal file paths.");

    const pillars = [
      ["7 Lyzr Agents + Deterministic Core", "LuLayers", "Menus hit regex fast-paths; image bills use dual-pass Lyzr, PDFs bypass text-only extractors, and math runs in TS.", N.cobalt],
      ["Dual-Pass OCR Check", "LuScanLine", "Two passes check high-risk key fields — nulling unclear IDs/dates/totals for owner confirmation & flagging tax mismatches.", N.emerald],
      ["Hybrid RAG + FTS Fallback", "LuSearchCheck", "768-dim cosine similarity + sanitized full-text fallback across 48 statutory rules with top-k citation enforcement.", N.amber],
      ["Fault Recovery & Audit Log", "LuDatabaseZap", "Transactional outbox (WhatsApp/Telegram failover after 3 tries), GSTR-3B outage retry & append-only DB triggers.", N.crimson],
    ];
    for (let i = 0; i < pillars.length; i++) {
      const [h, ic, d, col] = pillars[i];
      const colI = i % 2, rowI = Math.floor(i / 2);
      const px = 0.58 + colI * 6.22, py = 1.28 + rowI * 2.75;
      addRailSheet(s, { x: px, y: py, w: 5.95, h: 2.5, railColor: col });
      addCard(s, { x: px + 0.24, y: py + 0.24, w: 0.46, h: 0.46, fill: col, border: null, radius: 0.06 });
      s.addImage({ data: await iconImg(ic, "FFFFFF"), x: px + 0.33, y: py + 0.33, w: 0.28, h: 0.28 });
      s.addText(h, { x: px + 0.82, y: py + 0.27, w: 4.85, h: 0.4, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 15, bold: true, color: N.ink });
      s.addText(d, { x: px + 0.24, y: py + 0.88, w: 5.45, h: 1.38, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 11.8, color: N.ink2 });
    }
  }

  // S8 — CA ECONOMICS + MARGIN WATERFALL + COMPETITIVE TABLE
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "COMMERCIAL SUSTAINABILITY & MOAT", title: "Direct-to-MSME Unlimited Pro & 1-click CA Pack vs. incumbents", slideNum: 8 });
    s.addNotes("Present clean direct-to-MSME pricing + incumbent gaps cleanly.");

    const tbl = [
      ["Capability", "Lekha AI", "Tally", "ClearTax", "AI Bots"].map((h, ci) => ({
        text: h, options: { fill: { color: ci === 1 ? N.emerald : N.navy }, color: "FFFFFF", bold: true, fontFace: N.bodyFont, fontSize: 11, align: ci === 0 ? "left" : "center", valign: "middle" },
      })),
      ...([
        ["Voice/Photo (EN/HI/KN)", "✓ Native", "✗ Manual", "~ CSV", "~ Noisy"],
        ["Dual-Pass OCR + Edit", "✓ Verified", "✗ None", "✗ Minimal", "✗ Guesses"],
        ["8+ Laws + Mail Inbox", "✓ Unified", "✗ Accts", "~ Ent.", "✗ None"],
        ["Zero LLM Arithmetic", "✓ Code", "✓ Yes", "✓ Yes", "✗ Fails"],
        ["2B Hold + 180d Guard", "✓ Early", "✗ Late", "~ CA audit", "✗ None"],
        ["CA Tax vs FoSCoS", "✓ Split", "✗ None", "✗ None", "✗ Punts"],
      ].map((r, ri) => r.map((c, ci) => ({
        text: c, options: { fill: { color: ci === 1 ? N.emeraldSoft : ri % 2 === 0 ? "FFFFFF" : N.slateBg }, color: ci === 1 ? N.emerald : c.startsWith("✗") ? N.crimson : N.ink2, bold: ci <= 1, fontFace: N.bodyFont, fontSize: 10.8, align: ci === 0 ? "left" : "center", valign: "middle" },
      })))),
    ];
    s.addTable(tbl, {
      x: 0.58, y: 1.24, w: 7.15,
      colW: [2.45, 1.32, 1.12, 1.13, 1.13],
      rowH: [0.46, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56],
      border: { type: "solid", color: N.border, pt: 0.75 },
    });

    addMarginWaterfall(s, {
      x: 7.95, y: 1.24, w: 4.8, h: 2.52,
      cAi: N.crimson, cInfra: N.amber, cMargin: N.emerald,
      fontFace: N.bodyFont, titleColor: N.ink, textColor: N.ink2, mutedColor: N.muted,
      bgCard: N.white, borderColor: N.border,
    });
    addRailSheet(s, { x: 7.95, y: 3.92, w: 4.8, h: 1.14, railColor: N.cobalt });
    s.addText("Direct MSME Revenue Model", { x: 8.18, y: 4.02, w: 4.35, h: 0.28, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 12, bold: true, color: N.cobalt });
    s.addText("Free ₹0/mo (10 bills/mo) or Lekha Pro ₹400/mo (₹350/mo yearly = ₹4,200/yr), strictly unlimited bills.", { x: 8.18, y: 4.34, w: 4.35, h: 0.64, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 10.5, color: N.ink2 });

    addRailSheet(s, { x: 0.58, y: 5.26, w: 12.17, h: 1.54, railColor: N.emerald });
    s.addText(
      "TAM 6.3 Cr MSMEs · SAM ~1.4 Cr Formalized Firms · Year-1 SOM: 1,000 Partner CAs × 25 Shops = 25,000 MSMEs.\nTransparent Scope: OCR, 8+ calendars, mail inbox, GSTR-2B reconciliation, Tally-ready XLSX/CSV & Scrutiny ZIP run live today; GST portal ARN & WhatsApp Cloud use labelled swappable adapters.",
      { x: 0.84, y: 5.42, w: 11.65, h: 1.22, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: N.bodyFont, fontSize: 11, bold: true, color: N.ink }
    );
  }

  // S9 — VERIFIED EVALUATION LEDGER
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "PERSISTED EVALUATION LEDGER", title: "6/6 gauntlet traps, 30/30 GST + 16/16 Non-GST & 9/9 E2E passed", slideNum: 9 });
    s.addNotes("Exact verified dataset scores straight from automated suites.");

    addFramedShot(s, { x: 0.58, y: 1.24, w: 5.85, shotName: "crop_evals", label: "Automated Benchmark & Audit Ledger", caption: "Published on /evals & /judges: 8/8 suites green, 100% 50-bill OCR, 6/6 traps", border: N.border, radius: 0.04, fontFace: N.bodyFont });

    addHoursReductionBar(s, {
      x: 6.66, y: 1.24, w: 6.09, h: 2.08,
      cOld: N.crimson, cNew: N.emerald, bgCard: N.white, borderColor: N.border,
      titleColor: N.ink, textColor: N.ink2, fontFace: N.bodyFont,
    });

    [
      ["6 / 6 Gauntlet", "Poisoned bills caught (17(5), ₹54k 2B hold, faded bill, challan)", N.emerald],
      ["30 / 30 + 16 / 16", "30/30 GST Q&A + Traps; 16/16 Non-GST Hit@4 retrieval", N.cobalt],
      ["100% · 12.0s p95", "10-bill sample (10.6s p50) + 50/50 deterministic bill keys", N.amber],
      ["113 + 9 Green", "Unit/i18n parity tests + multilingual EN/HI/KN browser E2E", N.navy],
    ].forEach(([m, d, c], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const kx = 6.66 + col * 3.1, ky = 3.52 + row * 1.66;
      addRailSheet(s, { x: kx, y: ky, w: 2.98, h: 1.5, railColor: c });
      s.addText(m, { x: kx + 0.2, y: ky + 0.16, w: 2.62, h: 0.4, isTextBox: true, margin: 0, fontFace: N.headFont, fontSize: 15, bold: true, color: c });
      s.addText(d, { x: kx + 0.2, y: ky + 0.62, w: 2.62, h: 0.72, isTextBox: true, margin: 0, wrap: true, fontFace: N.bodyFont, fontSize: 10.8, color: N.ink2 });
    });
  }

  // S10 — FLUSH LIVE ADVISORY QR (Zero overlap above PIN strip)
  {
    const s = pres.addSlide();
    addNavyChrome(s, { kicker: "LIVE EVALUATION · INTERACTIVE ACCESS", title: "Evaluate Lekha AI on your phone at lekhaai.xyz", dark: true, slideNum: 10 });
    s.addNotes("Final interactive invitation with clean clearance above the PIN footer.");

    addFramedShot(s, {
      x: 0.58, y: 1.22, w: 7.42,
      shotName: "try_chat",
      label: "Interactive Sandbox (Telegram, WhatsApp & Web)",
      dark: true, frameFill: N.navyCard, barFill: "0A162C", border: N.borderDark, labelColor: N.emeraldBright, radius: 0.04, fontFace: N.bodyFont,
    });

    addRailSheet(s, { x: 0.58, y: 6.32, w: 7.42, h: 0.54, railColor: N.emeraldBright, fill: N.navyCard, border: N.borderDark });
    s.addText("Unified Demo PIN: 2468 across Vijaya, Canteen & JanAI Café · EN / HI / KN", { x: 0.78, y: 6.38, w: 7.02, h: 0.42, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: N.bodyFont, fontSize: 11.2, bold: true, color: N.emeraldBright });

    await addQrAccessCard(s, {
      x: 8.32, y: 1.22, w: 4.43, h: 5.64,
      bannerFill: N.emeraldBright, bannerTextColor: N.navy,
      title: "Judge Live Access",
      sublines: "Test CA Console · Edit a bill inline\nAsk 'FSSAI Form D1 due date?'\nTeam wrapchiktech · PS 3.1",
      accentColor: N.cobalt,
      fontFace: N.bodyFont, headFont: N.headFont,
    });
  }

  return saveDeckFile(pres, "03_Executive_Navy_CA_Deck.pptx", {
    name: "Lekha AI CA Executive Navy",
    headFontFace: N.headFont,
    bodyFontFace: N.bodyFont,
    colors: { dk1: N.navy, lt1: N.slateBg, dk2: N.ink2, lt2: N.white, accent1: N.emerald, accent2: N.cobalt, accent3: N.crimson, accent4: N.amber, accent5: N.emeraldBright, accent6: N.navyCard, hlink: N.cobalt, folHlink: N.muted },
  });
}
