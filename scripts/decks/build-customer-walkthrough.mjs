/**
 * Deck 5: Customer Day-in-the-Life & Booth Walkthrough Deck (7 Slides)
 * Ideal for 1:1 booth demos, Product/Impact track finals, and vernacular MSME storytelling.
 * Walks judges step-by-step through a real month at Vijaya Precision Works across every screen.
 */
import {
  pptxgen, HIGHLIGHTER_THEME, H_PAL as P,
  qrImg, addCard, addPill, addScreenMockup, addHeader, registerStandardMasters, saveThemed,
} from "./shared.mjs";

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.title = "Lekha.ai — Customer Journey & Live Booth Walkthrough";
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  registerStandardMasters(pres);

  // SLIDE 1 — PERSONA HOOK
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Introduce Ramesh (Vijaya Precision Works, Peenya): 4 staff, mixes wholesale CNC parts with retail hardware, zero back-office team.");
    addPill(s, { x: 0.58, y: 0.48, w: 3.6, h: 0.34, text: "CUSTOMER JOURNEY · BOOTH WALKTHROUGH", fill: P.darkCard, color: P.mark, fontSize: 9.5, border: P.lineDark });

    s.addText(
      [
        { text: "One Month at ", options: { color: P.white } },
        { text: "Vijaya Precision Works.", options: { color: P.mark } },
      ],
      { x: 0.58, y: 1.05, w: 6.1, h: 1.35, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 33, bold: true }
    );
    s.addText(
      "From crumpled purchase bills, truck challans and unread EPFO/FSSAI mail to one calm PIN-approved month — without changing how a shopkeeper works.",
      { x: 0.58, y: 2.58, w: 5.95, h: 1.0, isTextBox: true, margin: 0, fontSize: 13.5, color: P.mutedLight }
    );

    const profile = [
      ["Shop", "Vijaya Precision Works · Peenya, Bengaluru"],
      ["Staff & Licences", "10 staff (PF/ESI) · TDS · GSTR-1/3B · KSPCB CTO"],
      ["Language Mix", "Kannada speech on shop floor + English notices"],
      ["Monthly Stakes", "₹3.31L sales · ₹54,000 ITC at risk · ₹1.8L challan"],
    ];
    profile.forEach(([k, v], i) => {
      const py = 3.82 + i * 0.72;
      addCard(s, { x: 0.58, y: py, w: 5.95, h: 0.58, fill: P.darkCard, border: P.lineDark, radius: 0.1 });
      s.addText(k, { x: 0.76, y: py + 0.14, w: 1.55, h: 0.3, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: P.mark });
      s.addText(v, { x: 2.38, y: py + 0.14, w: 3.98, h: 0.3, isTextBox: true, margin: 0, fontSize: 10.5, color: P.white });
    });

    addScreenMockup(s, { x: 6.82, y: 0.85, w: 5.92, shotName: "story_mode", urlLabel: "lekhaai.vercel.app/story · 9m narrated Sarvam walkthrough", caption: "9-minute narrated customer story (Bulbul v4 audio)", darkFrame: true });
  }

  // SLIDE 2 — MONDAY 08:30 AM: SNAP BILL OR SPEAK IN KANNADA / HINDI
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Step 1: Ramesh drops a faded bill photo in Telegram or edits any OCR field directly on /app/bills.");
    addHeader(s, { kicker: "STEP 1 · BILL INTAKE & MANUAL EDIT CONTROL", title: "Drop a bill photo — fix any doubtful field yourself in 1 tap" });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 5.75, shotName: "try_chat", urlLabel: "/try · live EN/HI/KN Telegram & Web intake" });
    addScreenMockup(s, { x: 6.65, y: 1.24, w: 6.1, shotName: "owner_bills", urlLabel: "/app/bills · flagged Sri Ganesh Hardware + inline manual edit" });

    addCard(s, { x: 0.58, y: 5.45, w: 12.17, h: 1.38, fill: P.white, border: P.line, radius: 0.14 });
    const notes = [
      ["1. Dual-Pass Extraction", "Reader & Verifier check GSTIN checksums, invoice numbers & HSN tax slabs across printed or thermal paper."],
      ["2. Never Guesses Faded Digits", "Sri Ganesh Hardware bill flags 'Needs info' — asks Ramesh once in chat instead of corrupting the ledger."],
      ["3. Full Web Override (/app/bills/[id])", "Owner edits supplier, invoice no, date, taxable & CGST/SGST/IGST directly with audited persistence."],
    ];
    notes.forEach(([t, d], i) => {
      const nx = 0.78 + i * 4.02;
      s.addText(t, { x: nx, y: 5.62, w: 3.8, h: 0.28, isTextBox: true, margin: 0, fontSize: 11.5, bold: true, color: P.blue });
      s.addText(d, { x: nx, y: 5.96, w: 3.8, h: 0.74, isTextBox: true, margin: 0, fontSize: 10.2, color: P.ink2 });
    });
  }

  // SLIDE 3 — WEDNESDAY: NON-GST DEADLINES & HI@ COMPLIANCE INBOX
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Step 2: Ramesh forwards an EPFO/Pollution Board email to hi@lekhaai.xyz and adds custom shop tasks.");
    addHeader(s, { kicker: "STEP 2 · COMPLIANCE RADAR & MAIL TRIAGE", title: "Every legal deadline & government email lands in one place" });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 6.0, shotName: "owner_compliance", urlLabel: "/app/compliance · TDS, GST, PF/ESI, KSPCB CTO + custom tasks" });
    addScreenMockup(s, { x: 6.82, y: 1.24, w: 5.93, shotName: "owner_inbox", urlLabel: "/app/compliance/inbox · hi@ auto-triage & OTP purge" });

    addCard(s, { x: 0.58, y: 5.48, w: 12.17, h: 1.35, fill: P.band, border: null, radius: 0.14 });
    s.addText(
      [
        "Auto-Closes Open Tasks: 'PF for November 2026 filed and paid' proof email automatically closes the open PF task as Done.",
        "Custom Tasks + Pause Control: Owner adds Trade Licence / Factory renewal tasks, reschedules dates, or mutes alerts globally.",
        "Smart Regulatory Routing: Asking about FSSAI Schedule 4 / Form D1 answers from 48 dated rules or links directly to foscos.fssai.gov.in.",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 2, paraSpaceAfter: 6 } })),
      { x: 0.85, y: 5.64, w: 11.6, h: 1.05, isTextBox: true, margin: 0, fontSize: 11.2, color: P.white }
    );
  }

  // SLIDE 4 — FRIDAY: SAVING REAL RUPEES ON CREDIT & HIGHWAYS
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Step 3: Catch ₹54,000 unfiled Hosur Castings credit & block a 190-day delivery challan from a ₹1,80,000 road penalty.");
    addHeader(s, { kicker: "STEP 3 · CREDIT GUARD & TRUCK SHIELD", title: "Prevents ₹54,000 lost credit and ₹1,80,000 highway fines" });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 6.0, shotName: "owner_credit", urlLabel: "/app/credit · GSTR-2B risk meter & WhatsApp chase drafts" });
    addScreenMockup(s, { x: 6.82, y: 1.24, w: 5.93, shotName: "owner_trucks", urlLabel: "/app/trucks · 190-day job-worker block & 8h expiry alert" });

    addCard(s, { x: 0.58, y: 5.48, w: 5.95, h: 1.35, fill: P.riskSoft, border: "F1B5AB", radius: 0.14 });
    s.addText("Credit Saved: ₹54,000 (Hosur Castings HC/26/412)", { x: 0.8, y: 5.64, w: 5.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 12.2, bold: true, color: P.risk });
    s.addText("GSTR-2B JSON cross-check isolates unfiled suppliers, pins them from claiming, and drafts one-tap follow-up messages.", { x: 0.8, y: 5.98, w: 5.5, h: 0.72, isTextBox: true, margin: 0, fontSize: 10.6, color: P.ink2 });

    addCard(s, { x: 6.82, y: 5.48, w: 5.93, h: 1.35, fill: P.amberSoft, border: "E8CF96", radius: 0.14 });
    s.addText("Penalty Blocked: ₹1,80,000 (190-Day Job-Work Challan)", { x: 7.04, y: 5.64, w: 5.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 12.2, bold: true, color: P.amber });
    s.addText("Refuses simulated e-way creation on expired >180d movements & alerts Part-B extensions inside the legal 8h window.", { x: 7.04, y: 5.98, w: 5.5, h: 0.72, isTextBox: true, margin: 0, fontSize: 10.6, color: P.ink2 });
  }

  // SLIDE 5 — MONTH-END: OWNER PIN + CA WORKBENCH + JANAI KIOSK
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Step 4: Approve monthly return with 4-digit PIN; Accountant reviews via Deep Navy Console; unbanked shops assisted at JanAI Cafés.");
    addHeader(s, { kicker: "STEP 4 · APPROVAL, ACCOUNTANT REVIEW & INCLUSION", title: "Owner signs with PIN — CA & JanAI Café work in tailored UIs" });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 3.9, shotName: "owner_return", urlLabel: "/app/return · 4-digit PIN gate" });
    addScreenMockup(s, { x: 4.72, y: 1.24, w: 3.9, shotName: "owner_compliance", urlLabel: "lekhaai.xyz/app/compliance · FSSAI & ESI" });
    addScreenMockup(s, { x: 8.86, y: 1.24, w: 3.89, shotName: "janai_kiosk", urlLabel: "/janai · Assisted kiosk PIN gate" });

    addCard(s, { x: 0.58, y: 4.24, w: 3.9, h: 2.58, fill: P.white, border: P.line, radius: 0.14 });
    s.addText("Owner Signs Monthly Draft", { x: 0.78, y: 4.44, w: 3.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: P.ink });
    s.addText("Sees Table 3.1a, 4A, 4D & supplier holds cleanly before entering 4-digit PIN (Demo: 2468) and exporting Tally XML or Scrutiny ZIP.", { x: 0.78, y: 4.82, w: 3.5, h: 1.8, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink2 });

    addCard(s, { x: 4.72, y: 4.24, w: 3.9, h: 2.58, fill: "EFF4FF", border: "BDD1F9", radius: 0.14 });
    s.addText("CA Console Doubles Practice Capacity", { x: 4.92, y: 4.44, w: 3.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: P.blue });
    s.addText("MSME owners track GST (2026 IMS), FSSAI, ESI, TDS & 43B(h) on one calendar, and export a 1-click Compliance Pack ZIP for their CA.", { x: 4.92, y: 4.82, w: 3.5, h: 1.8, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink2 });

    addCard(s, { x: 8.86, y: 4.24, w: 3.89, h: 2.58, fill: P.markSoft, border: P.mark, radius: 0.14 });
    s.addText("JanAI Café Reaches Zero-Smartphone Shops", { x: 9.06, y: 4.44, w: 3.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: P.ink });
    s.addText("Local kiosk operator scans bills in high-contrast mode; shop owner hears spoken EN/HI/KN rules and authorizes via 4-digit PIN.", { x: 9.06, y: 4.82, w: 3.5, h: 1.8, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink });
  }

  // SLIDE 6 — COMMERCIAL IMPACT & UNIT ECONOMICS
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("Walk impact judges through revenue model, ~85% margin, and distribution via accountants and MSME clusters.");
    addHeader(s, { kicker: "SUSTAINABILITY & DISTRIBUTION", title: "Direct MSME pricing: Free ₹0 (10 bills/mo) & Pro ₹400/mo Unlimited", dark: true });

    const tiers = [
      { n: "Starter", p: "₹0 / mo", d: "Full legal calendar, hi@ inbox triage, 15 bill reads/mo & 48 compliance Q&A rules.", bg: P.darkCard, col: P.white, pCol: P.mark },
      { n: "Lekha Pro", p: "₹400 / mo", d: "Strictly unlimited bills (₹350/mo yearly), EN/HI/KN voice, hi@ bills+mail, 2026 IMS & Tally/Excel/JSON CA Pack.", bg: P.mark, col: P.ink, pCol: P.ink },
      { n: "Free Plan", p: "₹0 / mo", d: "Up to 10 bills/month, personalized compliance calendar, deadline reminders & plain-language Q&A.", bg: P.darkCard, col: P.white, pCol: P.blueSoft },
    ];
    tiers.forEach((t, i) => {
      const tx = 0.58 + i * 4.14;
      addCard(s, { x: tx, y: 1.28, w: 3.89, h: 3.05, fill: t.bg, border: t.bg === P.mark ? null : P.lineDark, radius: 0.16 });
      s.addText(t.n, { x: tx + 0.24, y: 1.5, w: 3.4, h: 0.32, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: t.col });
      s.addText(t.p, { x: tx + 0.24, y: 1.92, w: 3.4, h: 0.6, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 27, bold: true, color: t.pCol });
      s.addText(t.d, { x: tx + 0.24, y: 2.66, w: 3.4, h: 1.4, isTextBox: true, margin: 0, fontSize: 11.4, color: t.bg === P.mark ? P.ink : P.mutedLight });
    });

    const rowY = 4.6;
    addCard(s, { x: 0.58, y: rowY, w: 12.17, h: 2.2, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
    s.addText("Monthly MSME Time Saved (Measured Workflow)", { x: 0.84, y: rowY + 0.18, w: 5.5, h: 0.34, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: P.mark });
    s.addText(
      [
        "18+ hrs/mo manual spreadsheet typing -> ~1.5 hrs review",
        "₹54k–₹2.34L+ penalties avoided vs ₹400/mo unlimited Pro",
        "CA referral QR onboards 25 shops/CA with < ₹250 CAC",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 2, paraSpaceAfter: 8 } })),
      { x: 0.84, y: rowY + 0.64, w: 11.5, h: 1.38, isTextBox: true, margin: 0, fontSize: 12.5, color: P.white }
    );
  }

  // SLIDE 7 — LIVE INTERACTIVE JUDGE DEMO CARD
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Final slide: Invite judges to test live on their own phone via QR or inspect the live latency monitor.");
    addHeader(s, { kicker: "LIVE EVALUATION", title: "Scan to test Lekha.ai live on your own phone", dark: true });

    addScreenMockup(s, { x: 0.58, y: 1.24, w: 7.75, shotName: "live_feed", urlLabel: "lekhaai.vercel.app/live · real-time projector telemetry & latencies", caption: "Live Message & Agent Execution Monitor", darkFrame: true });

    addCard(s, { x: 8.68, y: 1.24, w: 4.07, h: 5.62, fill: P.white, border: null, radius: 0.2 });
    addCard(s, { x: 8.68, y: 1.24, w: 4.07, h: 0.68, fill: P.mark, border: null, radius: 0.2 });
    s.addText("Try It Now · Judge Access", { x: 8.84, y: 1.29, w: 3.75, h: 0.58, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 16, bold: true, color: P.ink });
    s.addImage({ data: await qrImg("https://lekhaai.vercel.app/try"), x: 9.28, y: 2.18, w: 2.86, h: 2.86 });
    s.addText("lekhaai.vercel.app/try", { x: 8.84, y: 5.25, w: 3.75, h: 0.34, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 12.5, bold: true, color: P.blue });
    s.addText("Ask: 'FSSAI Form D1 due date?'\nUnified Demo PIN: 2468 (Shop, Canteen & JanAI)", { x: 8.84, y: 5.68, w: 3.75, h: 0.85, isTextBox: true, margin: 0, align: "center", fontSize: 10.5, color: P.ink2 });
  }

  await saveThemed(pres, HIGHLIGHTER_THEME, "05_CustomerJourney_And_BoothWalkthrough.pptx");
}

main().catch((e) => { console.error(e); process.exit(1); });
