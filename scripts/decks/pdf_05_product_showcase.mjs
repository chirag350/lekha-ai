/**
 * Choice 5 (Visual Product Showcase Complete Deck, 8 slides):
 * Shows authentic live product UI screens across nearly every slide while covering
 * the full Problem 3.1 + Solution + Architecture + Evals + Economics + Transparency.
 */
import {
  PDF,
  createPdfPresentation, addPdfChrome, addPdfTitle, addCoverSlide,
  addIconCard, addStyledTable, addShotFrame, addCalloutStrip, addQrCard, finalizePdfDeck,
} from "./pdf-style.mjs";
import { loadVerifiedEvalRows } from "./deck-facts.mjs";

export async function build() {
  const TOTAL = 8;
  const ev = loadVerifiedEvalRows();
  const pres = createPdfPresentation({
    title: "Lekha.ai — Visual Product Complete Pitch Deck",
    subject: "Tech4Bharat GAVS Hackathon · Screen-First Complete Winning Choice",
  });

  // SLIDE 1 — Cover
  await addCoverSlide(pres, {
    kicker: "SCREEN-FIRST COMPLETE PITCH · TECH4BHARAT GAVS HACKATHON · PS 3.1",
    titleParts: [
      "Compliance Software\nSmall Shopkeepers ",
      { text: "Actually Understand", mint: true },
    ],
    subtitle: "Plain-language screens across English, Hindi and Kannada — backed by 7 synced Lyzr agents, deterministic TypeScript tax calculations, and 4-digit PIN approval.",
    highlights: [
      { stat: "3 Shops", label: "Realistic Demos", desc: "Vijaya CNC, Annapoorna Canteen & JanAI Café kiosk", tone: "blue" },
      { stat: ev.gauntletCaught, label: "Traps Blocked", desc: "ITC risk, s.17(5), 180d trucks & DRC-01C triage", tone: "rose" },
      { stat: "₹400", label: "Pro / Month", desc: "₹0 free up to 10 bills · Tally XML & Excel packs", tone: "mint" },
    ],
    metaPills: ["Mobile-First PWA", "No Jargon Cards", "PIN 2468"],
    shotName: "owner_home",
    shotCaption: "/app — Action-First Owner Home",
    footerText: "Choice 5 (Visual Product Showcase) · Every feature seen here runs live in browser & bot today",
    totalSlides: TOTAL,
  });

  // SLIDE 2 — The Problem & Complete Solution Model
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Replaces 15–20 hours of monthly bill chaos with one bilingual chat & visual action dashboard.",
      slideNum: 2, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Problem 3.1 & Our Solution: ", { text: "Why Every Small Shop Needs Plain Visibility", red: true }],
      "MSMEs lose 8–12% profit across four failure points; Lekha solves all four inside existing chat & inbox habits."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.65, w: 5.95, h: 4.15, tone: "rose", icon: "LuShieldAlert", badge: "The Problem (PS 3.1)",
      title: "Four Daily Traps Draining Cash Flow",
      bullets: [
        "Supplier Default: ~2,00,000 mismatch notices/yr when vendors skip GSTR-1 while owners assume credit is safe",
        "Highway Detentions: s.129 imposes 200% penalty when 180d challans or 8h e-way timers lapse on the road",
        "Scattered Duties: TDS (7th), ESI/PF staff thresholds, s.43B(h) 45-day vendor cutoffs & ₹20,000 FSSAI Form D-1",
        "Access Barrier: Dense English portals + ₹1,500–3,000 manual CA fees leave basic-phone owners behind",
      ],
    });

    await addIconCard(s, {
      x: 6.72, y: 1.65, w: 6.06, h: 4.15, tone: "blue", icon: "LuShieldCheck", badge: "The Lekha Solution",
      title: "Four-Stage Closed-Loop Protection",
      bullets: [
        "1. Zero-Friction Capture: Telegram, Web, Sarvam EN/HI/KN voice, hi@lekhaai.xyz mail & JanAI offline queue",
        "2. Dual-Pass AI Vision (Reader + Verifier): Reads scanned/thermal invoices cleanly; asks rather than guesses",
        "3. Deterministic Law Engine: src/gst & src/compliance compute 100% of tax paise, 49 RAG rules & 33 duties",
        "4. Owner Approval & Pack: 4-digit PIN (2468) gates returns; exports Tally XML, Excel & GSTR-1 JSON",
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.96, w: 12.23, h: 0.64, tone: "mint", icon: "LuCircleCheck",
      title: "7 Synced Lyzr Agents + Pure TypeScript",
      text: "Lyzr agents handle intent, reading, mail classification & RAG explanations; TypeScript computes every rupee, deadline & penalty.",
    });
  }

  // SLIDE 3 — Bills Register & 2026 IMS Credit Screen Showcase
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Safe ITC (₹52,524) vs Risky ITC (₹54,000) stays separated clearly; faded invoices hold in needs_info.",
      slideNum: 3, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Screen 1 · Bills & 2026 IMS: ", { text: "Catch Faded Invoices, Food Blocks & Non-Filers", blue: true }],
      "Shopkeepers tap Accept/Reject/Pending in plain language while CGST s.17(5) and missing numbers stay quarantined."
    );

    await addShotFrame(s, {
      x: 0.72, y: 1.60, w: 5.45,
      shotName: "owner_bills",
      label: "/app/bills — Purchase & Sale Register",
      caption: "Flags Needs Review faded bills + ₹3,825 catering block under s.17(5)(b)(i)",
      tone: "slate",
    });

    await addShotFrame(s, {
      x: 7.16, y: 1.60, w: 5.45,
      shotName: "owner_credit",
      label: "/app/credit — Tax Credit & 2026 IMS Review",
      caption: "Distinguishes Safe ITC vs 'Accepted · awaiting supplier' + real or simulated GSTR-2B",
      tone: "mint",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.88, w: 12.23, h: 0.72, tone: "blue", icon: "LuSearchCheck",
      title: "Verified Vision Accuracy",
      text: `Tested across 50 synthetic invoices in bills.read (${ev.billsAcc} accuracy, ${ev.billsP95} p95) — ${ev.billsFaded} blurry/faded invoice numbers held cleanly with zero wrong guesses.`,
    });
  }

  // SLIDE 4 — Highway Trucks, Driver Link & Monthly Return Screens
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Highway deadlines trigger 8-hour driver alerts; returns verify every number down to source bills + Tally export.",
      slideNum: 4, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Screen 2 · Trucks & Returns: ", { text: "₹1,80,000 Highway Alert & PIN-Gated Filing", red: true }],
      "Stops 190-day challans pre-dispatch, texts bilingual driver links, and builds Tally-ready monthly returns."
    );

    await addShotFrame(s, {
      x: 0.72, y: 1.60, w: 5.45,
      shotName: "owner_trucks",
      label: "/app/trucks — E-Way Watch + Driver Token /t/[token]",
      caption: "190-day bill blocked · Active consignment warns ₹1,80,000 s.129 risk inside 8h window",
      tone: "rose",
    });

    await addShotFrame(s, {
      x: 7.16, y: 1.60, w: 5.45,
      shotName: "owner_return",
      label: "/app/return/2026-11 — Monthly / QRMP Return & Exports",
      caption: "Shows ₹8,31,200 sales, ₹52,524 safe ITC, ₹97,092 payable, PIN 2468 & Tally XML/XLSX/JSON",
      tone: "gold",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.88, w: 12.23, h: 0.72, tone: "gold", icon: "LuTruck",
      title: "Zero-App Driver Form (/t/demo)",
      text: "Truck drivers receive a signed link displaying KA 01 AB 1234 Part-B confirmation in English, हिन्दी or ಕನ್ನಡ — zero logins or app installs required.",
    });
  }

  // SLIDE 5 — Compliance Inbox, Annapoorna 33 Laws & DRC-01C Chat
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Every compliance email & GST mismatch notice turns into exact rupee actions with Rule 59(6) warnings.",
      slideNum: 5, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Screen 3 · Inbox & Notice Triage: ", { text: "33 Legal Duties & DRC-01C Reconciliation", mint: true }],
      "Forwarded emails become tracked calendar duties while mismatch notices reconcile automatically against your books."
    );

    await addShotFrame(s, {
      x: 0.72, y: 1.60, w: 5.45,
      shotName: "owner_inbox",
      label: "/app/compliance/inbox — hi@lekhaai.xyz Triage",
      caption: "TRACES ₹3,450 TDS, Peenya Tools s.43B(h) & KSPCB consent sorted; non-compliance deleted",
      tone: "blue",
    });

    await addShotFrame(s, {
      x: 7.16, y: 1.60, w: 5.45,
      shotName: "try_chat",
      label: "/try — DRC-01C Notice Triage in Chat",
      caption: "₹30,800 notice -> ₹20,000 explained (RCM + timing) + ₹10,800 DRC-03 + Part B draft",
      tone: "peach",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.88, w: 12.23, h: 0.72, tone: "mint", icon: "LuCalendarClock",
      title: "Annapoorna Canteen 33-Law Intelligence",
      text: "12-staff canteen demo enforces ESI (15th), suppresses inapplicable PF (20+ threshold), tracks Kaveri Dairy 43B(h) & catches ₹20,000 FSSAI Form D-1 risk.",
    });
  }

  // SLIDE 6 — Vernacular Inclusion, JanAI Café & Architecture Proof
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "True vernacular + assisted access: non-English speakers & feature-phone shops stay 100% included.",
      slideNum: 6, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Screen 4 · Inclusivity: ", { text: "Hindi/Kannada UI & JanAI Café Offline Kiosk", blue: true }],
      "Backed by Sarvam AI voice, 7 synced Lyzr agents, 49 vector RAG rules & audited deterministic TypeScript."
    );

    await addShotFrame(s, {
      x: 0.72, y: 1.60, w: 5.45,
      shotName: "owner_hindi",
      label: "/app (हिन्दी) — Live Vernacular Parity",
      caption: "Instant toggle across English, हिन्दी & ಕನ್ನಡ verified by i18n-parity tests",
      tone: "blue",
    });

    await addShotFrame(s, {
      x: 7.16, y: 1.60, w: 5.45,
      shotName: "janai_kiosk",
      label: "/janai — Three-Step Assisted Workspace",
      caption: "Native-language consent -> Offline queue -> Owner PIN 2468 + instant phone receipt",
      tone: "gold",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.88, w: 12.23, h: 0.72, tone: "navy", icon: "LuCpu",
      title: "7 Lyzr Agents · Sarvam Voice · Postgres pgvector",
      text: "Router, Reader, Verifier, Intake, Compliance Rules (49 rules), Notice Triage & Inbox synced cleanly with Lyzr Studio.",
    });
  }

  // SLIDE 7 — Eval Scorecard, Pricing & Transparent Boundaries
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Open evals prove accuracy; transparent badges prove honesty; ₹0 / ₹400/mo pricing fits every Indian shop.",
      slideNum: 7, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Proof, Economics & Scope: ", { text: "Verified Numbers & Honest Boundaries", mint: true }],
      "Full benchmark telemetry paired with ₹0 Free / ₹400 Pro pricing and transparent Mock Portal simulation."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.60, w: 6.35, colW: [2.15, 1.55, 2.65], rowH: 0.36, fontSize: 9.0,
      headers: ["Verification Check", "Observed", "Meaning"],
      rows: [
        ["gauntlet (Vijaya)", { text: ev.gauntletCaught, bold: true, color: PDF.mint }, "All planted traps caught cleanly"],
        ["bills.read (50 bills)", { text: `${ev.billsAcc} (${ev.billsP95})`, bold: true, color: PDF.mint }, `${ev.billsFaded} faded caught (0 guesses)`],
        ["rules & compliance RAG", { text: `${ev.rulesRetrieval} · ${ev.complianceRetrieval}`, bold: true, color: PDF.mint }, "768-dim vector + FTS hit@4"],
        ["notices.math", { text: ev.noticesMath, bold: true, color: PDF.mint }, "Deterministic Part B / DRC-03 math"],
        ["Vitest + Playwright E2E", { text: "116 · 9/9", bold: true, color: PDF.mint }, "TypeScript, ESLint & full UI pass"],
      ],
    });

    await addIconCard(s, {
      x: 7.10, y: 1.60, w: 2.75, h: 1.92, tone: "slate", icon: "LuWallet",
      title: "Lekha Free", metric: "₹0 / mo", body: "10 bills/mo · 33-law calendar · EN/HI/KN",
    });
    await addIconCard(s, {
      x: 10.03, y: 1.60, w: 2.75, h: 1.92, tone: "blue", icon: "LuShieldCheck",
      title: "Lekha Pro", metric: "₹400 / mo", body: "₹4,200/yr · Unlimited, voice, hi@ & Tally",
    });

    await addIconCard(s, {
      x: 0.55, y: 4.10, w: 6.35, h: 2.52, tone: "gold", icon: "LuTriangleAlert", badge: "Transparent Scope",
      title: "Real Code vs Simulated Mock GST Portal",
      bullets: [
        "LIVE: 7 Lyzr agents, PDF vision, 49 vector rules, 33 laws, hi@ mail, Sarvam voice, Tally/XLSX/JSON",
        "SIMULATED (/mock-portal): Portal ARNs & demo 2B fetch use badged GSP-ready adapters",
        "STAGED: WhatsApp Cloud API built behind WHATSAPP_ENABLED pending Meta review",
      ],
    });

    await addShotFrame(s, {
      x: 8.02, y: 3.68, w: 3.85,
      shotName: "mock_portal",
      label: "/mock-portal — Resilience",
      caption: "Inspect GSTN timeout recovery live",
      tone: "rose",
    });
  }

  // SLIDE 8 — Judge Tour & Live Access
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Thank you · Lekha.ai · Team wrapchiktech · PIN 2468 unlocks every guided demo flow.",
      slideNum: 8, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Tour Every Screen Live: ", { text: "QR Access & Direct Judge Links", blue: true }],
      "Jump straight into any demo workspace, audio story, live eval scorecard or portal resilience sandbox."
    );

    await addQrCard(s, {
      x: 0.55, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/demo?as=owner",
      title: "Owner Workspace",
      subtitle: "Vijaya Precision Works\nIMS, Trucks, Return & Inbox\nlekhaai.xyz/demo?as=owner",
      pinLabel: "Demo PIN: 2468",
    });
    await addQrCard(s, {
      x: 3.70, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/try",
      title: "Live Bot & Chat",
      subtitle: "Send bills or ask questions\nIncludes Telegram link\nlekhaai.xyz/try",
      pinLabel: "EN · HI · KN voice & chat",
    });

    addStyledTable(s, {
      x: 6.86, y: 1.66, w: 5.92, colW: [2.25, 3.67], rowH: 0.55, fontSize: 9.5,
      headers: ["Live Route", "Feature Demonstrated"],
      rows: [
        [{ text: "/demo?as=owner", bold: true, color: PDF.blue }, "Peenya shop: 6 traps caught, Tally XML & PIN 2468 filing"],
        [{ text: "/demo?as=canteen", bold: true, color: PDF.blue }, "Annapoorna Canteen: ESI threshold, 43B(h) & ₹20k FSSAI D-1"],
        [{ text: "/demo?as=janai", bold: true, color: PDF.blue }, "JanAI Café assisted kiosk: spoken consent & offline queue"],
        [{ text: "/story", bold: true, color: PDF.blue }, "Narrated monthly story with synchronized visual scenes"],
        [{ text: "/evals & /judges", bold: true, color: PDF.blue }, "Live test metrics, 7 synced agents & honest architecture"],
        [{ text: "/mock-portal", bold: true, color: PDF.blue }, "Test simulated GSTN timeout recovery cleanly"],
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.98, w: 12.23, h: 0.64, tone: "blue", icon: "LuQrCode",
      title: "Team wrapchiktech",
      text: "Tech4Bharat GAVS Hackathon 2026 · Problem Statement 3.1 · Built end-to-end with verified TypeScript math & zero AI slop.",
    });
  }

  return await finalizePdfDeck(pres, "05_Lekha_Visual_Product_Showcase_Deck.pptx", "Lekha.ai Choice 5 — Visual Showcase");
}
