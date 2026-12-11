/**
 * Choice 2 (Story-First Complete Winning Deck, 8 slides):
 * Opens inside real Bengaluru MSME pain & field stories, then delivers the full
 * solution, UI screens, 7-agent deterministic core, eval proof, pricing & live QR.
 */
import {
  PDF, FONT,
  createPdfPresentation, addPdfChrome, addPdfTitle, addCoverSlide,
  addIconCard, addStyledTable, addShotFrame, addCalloutStrip, addQrCard, finalizePdfDeck,
} from "./pdf-style.mjs";
import { loadVerifiedEvalRows, LYZR_AGENTS_7, VIJAYA_TRAPS_6 } from "./deck-facts.mjs";

export async function build() {
  const TOTAL = 8;
  const ev = loadVerifiedEvalRows();
  const pres = createPdfPresentation({
    title: "Lekha.ai — Story-Led Complete Pitch Deck",
    subject: "Tech4Bharat GAVS Hackathon · MSME Stories + Complete Architecture & Economics",
  });

  // SLIDE 1 — Cover (Story Hook)
  await addCoverSlide(pres, {
    kicker: "PEENYA & CHIKPETE FIELD INSPIRED · TECH4BHARAT GAVS HACKATHON · PS 3.1",
    titleParts: [
      "One Missed Bill Costs a Shopkeeper\n",
      { text: "Up to ₹1,80,000 Overnight", red: true },
    ],
    subtitle: "Lekha.ai sits inside Telegram, Email, Web and assisted JanAI kiosks to catch blocked credits, expired trucks, tax notices and 33 statutory cutoffs before the damage happens.",
    highlights: [
      { stat: "₹1.80L", label: "Highway Fine Stopped", desc: "8-hour extension alerts & tokenized driver link /t/[token]", tone: "rose" },
      { stat: "₹54,000", label: "Bad ITC Isolated", desc: "Unfiled supplier credit held back before GSTR-3B filing", tone: "blue" },
      { stat: "₹20,000", label: "FSSAI Penalty Caught", desc: "Annapoorna Canteen email alert turned straight into a due date", tone: "gold" },
    ],
    metaPills: ["English · हिन्दी · ಕನ್ನಡ", "7 Synced Lyzr Agents", "PIN 2468 Owner Gate"],
    shotName: "story_mode",
    shotCaption: "/story — A Month at Vijaya Precision Works",
    footerText: "Choice 2 (Story-First Complete Deck) · Real Indian MSME scenarios backing the full platform",
    totalSlides: TOTAL,
  });

  // SLIDE 2 — The Problem Statement & Working Capital Chart
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "MSMEs lose 8–12% of yearly profit because compliance alerts arrive only after penalties trigger.",
      slideNum: 2, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Why Small Businesses Bleed Cash: ", { text: "The Peenya Ledger Reality", red: true }],
      "At Vijaya Precision Works (20 invoices, ₹8,31,200 sales), more than half of input tax credit is unsafe without checks."
    );

    s.addShape("roundRect", {
      x: 0.55, y: 1.64, w: 5.10, h: 4.92, rectRadius: 0.08,
      fill: { color: "F8FAFC" }, line: { color: "CBD5E1", pt: 1.2 },
    });
    s.addText("Vijaya Precision Works Credit Risk (₹1,12,077)", {
      x: 0.72, y: 1.74, w: 4.75, h: 0.34,
      fontFace: FONT, fontSize: 11.4, bold: true, color: PDF.navy, margin: 0,
    });
    s.addChart(
      pres.ChartType.doughnut,
      [{
        name: "Credit",
        labels: ["Safe ITC · ₹52,524 (47%)", "Hosur Unfiled · ₹54,000 (48%)", "s.17(5) Catering · ₹3,825 (3%)", "Faded Held · ₹1,728 (2%)"],
        values: [52524, 54000, 3825, 1728],
      }],
      {
        x: 0.75, y: 2.15, w: 4.65, h: 3.45,
        chartColors: [PDF.mint, PDF.crimson, PDF.gold, PDF.subtle],
        showLegend: true, legendPos: "b", legendFontSize: 8.6,
        showPercent: false, showValue: false,
        holeSize: 54,
      }
    );
    s.addText("Without IMS + s.17(5) checks, owners over-claim ₹59,553 and receive DRC-01C mismatch notices months later.", {
      x: 0.72, y: 5.68, w: 4.75, h: 0.70,
      fontFace: FONT, fontSize: 9.0, color: PDF.muted, margin: 0,
    });

    await addIconCard(s, {
      x: 5.88, y: 1.64, w: 6.90, h: 1.54, tone: "rose", icon: "LuShieldAlert", badge: "Problem 1",
      title: "~2,00,000 Mismatch Notices & 8–12% Profit Drag",
      body: "Indian micro enterprises spend 15–20 hours/month chasing paper bills and pay ₹1,500–3,000 per return, yet still face unexpected Rule 59(6) blocks.",
    });
    await addIconCard(s, {
      x: 5.88, y: 3.33, w: 6.90, h: 1.54, tone: "peach", icon: "LuTruck", badge: "Problem 2",
      title: "Highway & Operational Chaos Beyond GST",
      body: "180-day challan limits, 8-hour e-way cutoffs, 45-day MSME s.43B(h) supplier rules, ESI/PF thresholds and FSSAI deadlines break across WhatsApp & inbox silos.",
    });
    await addIconCard(s, {
      x: 5.88, y: 5.02, w: 6.90, h: 1.54, tone: "gold", icon: "LuGlobe", badge: "Problem 3",
      title: "Vernacular & Feature-Phone Exclusion",
      body: "English portals lock out Kannada/Hindi shopkeepers and offline cash businesses unless help speaks their language and works via local kiosks.",
    });
  }

  // SLIDE 3 — The Solution + Vernacular UI Proof
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Zero English required — bills, alerts, driver forms and audio replies run natively in EN, हिन्दी and ಕನ್ನಡ.",
      slideNum: 3, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["The Solution: ", { text: "Send a Photo, Mail or Voice Note — Get Calm Clarity", blue: true }],
      "Four habits every business already knows replace complicated accounting tools."
    );

    await addShotFrame(s, {
      x: 0.55, y: 1.65, w: 6.45,
      shotName: "owner_hindi",
      label: "/app (हिन्दी) — Live Owner Workspace",
      caption: "Every rupee card, compliance reminder & Tally pack works natively in Hindi, Kannada & English",
      tone: "blue",
    });

    await addIconCard(s, {
      x: 7.22, y: 1.65, w: 5.56, h: 1.15, tone: "blue", stepNum: "1",
      title: "Capture Anywhere (Telegram · Web · hi@ Mail · Voice)",
      body: "Photos, multi-page scanned PDFs, forwarded vendor mail & Sarvam EN/HI/KN voice notes enter one unified queue.",
    });
    await addIconCard(s, {
      x: 7.22, y: 2.92, w: 5.56, h: 1.15, tone: "mint", stepNum: "2",
      title: "Dual-Pass Vision Never Guesses Faded Numbers",
      body: "Reader reads the invoice; Verifier re-checks totals & asks one short question if a bill number is illegible.",
    });
    await addIconCard(s, {
      x: 7.22, y: 4.19, w: 5.56, h: 1.15, tone: "gold", stepNum: "3",
      title: "Deterministic Law Engine (49 Rules + 33 Duties)",
      body: "Pure TypeScript enforces IMS, s.17(5), e-way 180d, s.43B(h), ESI/PF headcount, FSSAI & DRC-01C reconciliation.",
    });
    await addIconCard(s, {
      x: 7.22, y: 5.46, w: 5.56, h: 1.15, tone: "rose", stepNum: "4",
      title: "Human PIN 2468 Gate & CA-Ready Tally Pack",
      body: "Nothing submits silently — owner approves with PIN 2468 and exports clean Tally XML, Excel & GSTR-1 JSON.",
    });
  }

  // SLIDE 4 — Vijaya Traps + Highway Driver Rescue
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Every highway truck alert gives the driver a zero-login bilingual link while protecting the owner against s.129.",
      slideNum: 4, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Peenya Case Study: ", { text: "6 / 6 Mistakes Stopped Before Month-End", red: true }],
      "From faded hardware bills to ₹1,80,000 roadside e-way exposure and ₹30,800 DRC-01C mismatch triage."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 7.25, colW: [2.05, 1.35, 3.85], rowH: 0.56, fontSize: 9.2,
      headers: ["Trapped Scenario", "Exposure", "What Lekha Executed"],
      rows: VIJAYA_TRAPS_6.map(([a, b, c]) => [a, { text: b, bold: true, color: PDF.crimson }, c]),
    });

    await addShotFrame(s, {
      x: 8.00, y: 1.64, w: 4.78,
      shotName: "owner_trucks",
      label: "/app/trucks — Live Consignment Shield",
      caption: "190d blocked challan + 8h window with ₹1.80L warning & driver link",
      tone: "rose",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.88, w: 12.23, h: 0.72, tone: "mint", icon: "LuPhone",
      title: "Driver Vehicle Update (/t/[token])",
      text: "Truck drivers never install an app or log in — one link opens a bilingual KA 01 AB 1234 Part-B entry card across EN, हिन्दी and ಕನ್ನಡ.",
    });
  }

  // SLIDE 5 — Annapoorna Canteen (33 Laws + Inbox) & JanAI Café
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Built for real shopkeepers: headcount rules suppress PF noise while mail triage catches ₹20k FSSAI fines.",
      slideNum: 5, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Beyond GST: ", { text: "Annapoorna Canteen & JanAI Café Kiosk", mint: true }],
      "Non-GST compliance (ESI, s.43B(h), FSSAI Form D-1) plus assisted service for no-smartphone businesses."
    );

    await addShotFrame(s, {
      x: 0.55, y: 1.65, w: 6.05,
      shotName: "canteen_home",
      label: "/app/compliance — Annapoorna Canteen (12 Staff)",
      caption: "Tracks ESI (10+ staff), skips PF (20+), flags Kaveri Dairy 43B(h) & ₹20k FSSAI Form D-1",
      tone: "peach",
    });

    await addShotFrame(s, {
      x: 6.80, y: 1.65, w: 5.98,
      shotName: "janai_kiosk",
      label: "/janai — JanAI Café Assisted Mode",
      caption: "3-step flow: Native-language Consent -> Offline Bill Queue -> Owner PIN 2468 + Receipt",
      tone: "gold",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.92, w: 12.23, h: 0.68, tone: "blue", icon: "LuMail",
      title: "hi@lekhaai.xyz Zero-Retention Mail Inbox",
      text: "Vendor bills & govt PDFs forwarded to your shop's hi+alias address enter the register; newsletters, personal mail & bank OTPs are deleted immediately.",
    });
  }

  // SLIDE 6 — How It Works Under the Hood (7 Agents + Deterministic Core + Evals)
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "AI never computes tax arithmetic — pure tested TypeScript ensures identical inputs yield exact paise outputs.",
      slideNum: 6, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Architecture & Proof: ", { text: "7 Synced Lyzr Agents + Deterministic Core", blue: true }],
      `Verified by live automated benchmarks (${ev.gauntletCaught} gauntlet · ${ev.billsAcc} bill accuracy · ${ev.rulesRetrieval} vector RAG).`
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 7.45, colW: [1.95, 1.30, 4.20], rowH: 0.54, fontSize: 9.1,
      headers: ["Lyzr Agent", "ID", "Single Responsibility"],
      rows: LYZR_AGENTS_7.map(([name, id, desc]) => [
        { text: name, bold: true, color: PDF.navy },
        { text: id, bold: true, color: PDF.blue },
        desc,
      ]),
    });

    await addIconCard(s, {
      x: 8.20, y: 1.64, w: 4.58, h: 2.38, tone: "mint", icon: "LuCircleCheck", badge: "Live Verified",
      title: "Automated Eval Scorecard",
      bullets: [
        `gauntlet: ${ev.gauntletCaught} planted traps caught`,
        `bills.read: ${ev.billsAcc} across 50 bills (${ev.billsP95} p95)`,
        `bills.read faded: ${ev.billsFaded} caught (0 guessed)`,
        `rules.retrieval / compliance: ${ev.rulesRetrieval} & ${ev.complianceRetrieval}`,
        `notices.math: ${ev.noticesMath} · 116 Unit + 9 E2E tests`,
      ],
    });

    await addIconCard(s, {
      x: 8.20, y: 4.18, w: 4.58, h: 2.38, tone: "navy", icon: "LuScale", badge: "ADR-0002",
      title: "Why Only 7 Agents?",
      body: "Credit Guard, Truck Shield & Return moved to deterministic TypeScript (src/gst & src/compliance). Hybrid 768-dim pgvector + FTS covers 49 dated laws with official portal links on low confidence.",
    });
  }

  // SLIDE 7 — Direct Pricing & Honest Scope
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "₹0 to start, ₹400/mo unlimited — and every simulated GST portal boundary is visibly badged.",
      slideNum: 7, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Business Model & Honesty: ", { text: "₹0 Free · ₹400/mo Pro · Transparent Scope", mint: true }],
      "Affordable direct-to-MSME pricing paired with clean GSP adapter readiness and /mock-portal testing."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.66, w: 3.85, h: 2.40, tone: "slate", icon: "LuWallet", badge: "₹0 Forever",
      title: "Lekha Free", metric: "10 bills / month",
      body: "Full 33-law compliance calendar, overdue/upcoming reminders, plain-English/HI/KN GST chat & summaries.",
    });
    await addIconCard(s, {
      x: 4.60, y: 1.66, w: 4.05, h: 2.40, tone: "blue", icon: "LuShieldCheck", badge: "₹4,200 / yr",
      title: "Lekha Pro", metric: "₹400/mo (₹350/mo annual)",
      body: "Unlimited bills, IMS reconciliation, 180d & 8h truck alerts, Sarvam voice, hi@ inbox & Tally XML / Excel packs.",
    });

    // Simple ROI box
    await addIconCard(s, {
      x: 8.85, y: 1.66, w: 3.93, h: 2.40, tone: "mint", icon: "LuIndianRupee", badge: "Fast Payback",
      title: "Clear MSME ROI", metric: "1 Error Saved = 9+ Mos",
      body: "Preventing a single ₹3,825 s.17(5) food block or ₹20,000 FSSAI fine pays for months to years of Pro.",
    });

    addStyledTable(s, {
      x: 0.55, y: 4.30, w: 12.23, colW: [3.2, 4.5, 4.53], rowH: 0.54, fontSize: 9.4,
      headers: ["Area", "Running Live Today", "Simulated / Staged for Production"],
      rows: [
        ["AI, OCR, RAG & Inbox", "7 Lyzr agents, dual-pass vision, 49 vector rules, 33 laws, hi@ IMAP", "Optional real_photos upload slot ready for pilot shop photos"],
        ["Channels & Voice", "Web App, Telegram Bot (@LekhaaiBot), Sarvam EN/HI/KN, JanAI Café", "WhatsApp Cloud API code built behind flag (waiting Meta review)"],
        ["GSTN / NIC / Exports", "Real GSTR-2B file parse, Tally XML, Excel & GSTR-1 JSON packs", "SIMULATED MOCK GST PORTAL (/mock-portal) ready to swap to licensed GSP"],
      ],
    });
  }

  // SLIDE 8 — Try It Live Right Now
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Every demo workspace uses Demo PIN 2468 — open directly from QR or browser links.",
      slideNum: 8, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Judge Walkthrough: ", { text: "See Every Feature Running Live", blue: true }],
      "Test all 3 demo businesses, run /mock-portal failure drills, or check /evals and /judges directly."
    );

    await addQrCard(s, {
      x: 0.55, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/demo?as=owner",
      title: "Vijaya Owner Demo",
      subtitle: "Peenya CNC · 6 traps\nIMS + Trucks + Return\nlekhaai.xyz/demo?as=owner",
      pinLabel: "PIN: 2468",
    });
    await addQrCard(s, {
      x: 3.70, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/story",
      title: "Interactive Story",
      subtitle: "Narrated visual walkthrough\nBefore vs After scenes\nlekhaai.xyz/story",
      pinLabel: "EN / HI / KN audio",
    });

    addStyledTable(s, {
      x: 6.86, y: 1.66, w: 5.92, colW: [2.25, 3.67], rowH: 0.55, fontSize: 9.5,
      headers: ["Route", "Purpose"],
      rows: [
        [{ text: "/demo?as=owner", bold: true, color: PDF.blue }, "Vijaya Precision Works (20 bills, DRC-01C, Tally pack)"],
        [{ text: "/demo?as=canteen", bold: true, color: PDF.blue }, "Annapoorna Canteen (12 staff ESI/PF, 43B(h), FSSAI D-1)"],
        [{ text: "/demo?as=janai", bold: true, color: PDF.blue }, "JanAI Café assisted kiosk (spoken consent, queue & PIN)"],
        [{ text: "/try", bold: true, color: PDF.blue }, "Test live chat, sample purchase/sale bills & Telegram bot"],
        [{ text: "/evals & /judges", bold: true, color: PDF.blue }, "Verified benchmarks, agent sync status & code inventory"],
        [{ text: "/mock-portal", bold: true, color: PDF.blue }, "Simulate GSTN timeouts & watch safe error handling"],
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.98, w: 12.23, h: 0.64, tone: "blue", icon: "LuQrCode",
      title: "Team wrapchiktech",
      text: "Tech4Bharat GAVS Hackathon 2026 · Problem Statement 3.1 · Open-source TypeScript + Lyzr + Sarvam compliance platform.",
    });
  }

  return await finalizePdfDeck(pres, "02_Lekha_Story_Led_Impact_Deck.pptx", "Lekha.ai Choice 2 — Story Led");
}
