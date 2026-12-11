/**
 * Choice 1 (Balanced Executive Complete Deck, 8 slides):
 * Covers Problem 3.1 -> Solution & Channels -> Field Proof (Peenya + Canteen + JanAI)
 * -> 7-Agent Architecture -> Live Verified Evals -> Pricing & Boundaries -> Try It Live.
 */
import {
  PDF, FONT,
  createPdfPresentation, addPdfChrome, addPdfTitle, addCoverSlide,
  addIconCard, addStyledTable, addShotFrame, addCalloutStrip, addQrCard, finalizePdfDeck,
} from "./pdf-style.mjs";
import { loadVerifiedEvalRows, VIJAYA_TRAPS_6 } from "./deck-facts.mjs";

export async function build() {
  const TOTAL = 8;
  const ev = loadVerifiedEvalRows();
  const pres = createPdfPresentation({
    title: "Lekha.ai — Complete MSME GST & Compliance Pitch (Executive)",
    subject: "Tech4Bharat GAVS Hackathon · Problem Statement 3.1",
  });

  // SLIDE 1 — Cover
  await addCoverSlide(pres, {
    kicker: "TEAM WRAPCHIKTECH · TECH4BHARAT GAVS HACKATHON · PS 3.1",
    titleParts: [
      "GST, e-Way & Legal Compliance\nin ",
      { text: "One Chat Window", red: true },
    ],
    subtitle: "Small factories, hardware shops and eateries send a bill photo, PDF, forwarded mail or voice note in English, Hindi or Kannada. Tested TypeScript calculates every rupee; nothing files without an owner's 4-digit PIN.",
    highlights: [
      { stat: "7 Agents", label: "Lyzr + Voice", desc: "Dual-pass bill reading, mail triage, RAG Q&A & notice drafts", tone: "blue" },
      { stat: "49 Rules", label: "33 Legal Duties", desc: "GST, IMS, e-way, TDS, PF/ESI, FSSAI & MSME 43B(h)", tone: "mint" },
      { stat: ev.gauntletCaught, label: "Peenya Gauntlet", desc: `${ev.billsAcc} bill field accuracy · ${ev.rulesRetrieval} vector retrieval`, tone: "gold" },
    ],
    metaPills: ["Telegram & Web Live", "Sarvam EN / HI / KN Voice", "Demo PIN 2468"],
    shotName: "landing_hero",
    shotCaption: "lekhaai.xyz — Live Web & Bot Flow",
    footerText: "Choice 1 (Executive Overview) · Complete standalone pitch · Zero invented tax math",
    totalSlides: TOTAL,
  });

  // SLIDE 2 — Problem Statement 3.1 + Clustered Benchmark Chart
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Indian MSMEs lose 8–12% of yearly profit and 15–20 hours a month chasing preventable compliance errors.",
      slideNum: 2, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["The Problem (PS 3.1): ", { text: "Compliance Leaks Cash Flow Every Week", red: true }],
      "Shopkeepers discover unfiled supplier tax credits, expired e-way bills, and missed food/labour dates only after penalties hit."
    );

    s.addShape("roundRect", {
      x: 0.55, y: 1.62, w: 5.55, h: 4.95, rectRadius: 0.08,
      fill: { color: "F8FAFC" }, line: { color: "CBD5E1", pt: 1.2 },
    });
    s.addText("Monthly Owner Burden: Manual vs Lekha Pro", {
      x: 0.72, y: 1.72, w: 5.2, h: 0.34,
      fontFace: FONT, fontSize: 11.8, bold: true, color: PDF.navy, margin: 0,
    });
    s.addChart(
      pres.ChartType.bar,
      [
        { name: "Manual Workflow", labels: ["Paperwork (hrs/mo)", "Cleanup Fee (₹k/mo)", "Profit Lost (%)"], values: [18, 2.2, 10] },
        { name: "With Lekha Pro", labels: ["Paperwork (hrs/mo)", "Cleanup Fee (₹k/mo)", "Profit Lost (%)"], values: [1.5, 0.4, 1.5] },
      ],
      {
        x: 0.72, y: 2.15, w: 5.2, h: 3.35,
        barDir: "col", barGrouping: "clustered",
        chartColors: [PDF.crimson, PDF.blue],
        showLegend: true, legendPos: "b", legendFontSize: 9.5,
        catAxisLabelFontSize: 9.2, valAxisLabelFontSize: 9,
        valGridLine: { color: "E2E8F0", pt: 0.6 },
        showValue: true, dataLabelFontSize: 9, dataLabelColor: PDF.navy,
      }
    );
    s.addText("Benchmarks: 15–20 hrs/mo manual paperwork, ₹1,500–3,000/return CA cleanup, ~2,00,000 mismatch notices/yr.", {
      x: 0.72, y: 5.65, w: 5.2, h: 0.72,
      fontFace: FONT, fontSize: 8.8, color: PDF.muted, margin: 0,
    });

    await addIconCard(s, {
      x: 6.30, y: 1.62, w: 3.12, h: 2.38, tone: "rose", icon: "LuShieldAlert",
      title: "Unfiled Supplier Credit",
      body: "2026 IMS rules require accepting/rejecting bills while blocked vendors trigger ~2L DRC-01C mismatch notices.",
    });
    await addIconCard(s, {
      x: 9.62, y: 1.62, w: 3.16, h: 2.38, tone: "peach", icon: "LuTruck",
      title: "Highway Seizures (s.129)",
      body: "Expired e-way bills or >180-day challans invite 200% tax penalties on the roadside.",
    });
    await addIconCard(s, {
      x: 6.30, y: 4.18, w: 3.12, h: 2.38, tone: "gold", icon: "LuCalendarClock",
      title: "33 Statutory Cutoffs",
      body: "GST, TDS (7th), ESI/PF (15th), MSME s.43B(h) 45-day vendor limits & ₹20,000 FSSAI Form D-1 overlap.",
    });
    await addIconCard(s, {
      x: 9.62, y: 4.18, w: 3.16, h: 2.38, tone: "lavender", icon: "LuGlobe",
      title: "Language & Access Gap",
      body: "Dense English tax PDFs exclude shopkeepers operating in Hindi, Kannada or basic feature phones.",
    });
  }

  // SLIDE 3 — End-to-End Solution & Live Channels
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Same chat habit across Telegram, Web, Email & Voice — zero new software training needed.",
      slideNum: 3, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["The Solution: ", { text: "Send · Read · Check · PIN Approve", blue: true }],
      "Four clean steps turn messy bills, vendor emails and voice notes into safe monthly returns and CA-ready packs."
    );

    const steps = [
      { n: "1", tone: "blue", t: "Send Anywhere", b: ["Photo/PDF in Web or Telegram", "Forward bills/notices to hi@lekhaai.xyz", "Speak EN/HI/KN notes via Sarvam AI"] },
      { n: "2", tone: "mint", t: "Dual-Pass Read", b: ["Reader extracts GSTIN, items & tax", "Verifier cross-checks totals in paise", "Asks owner on faded fields — never guesses"] },
      { n: "3", tone: "gold", t: "Code Checks Law", b: ["IMS, s.17(5), Rule 37 & 180d truck limits", "Notice triage for DRC-01B / DRC-01C", "Tailors 33 duties by staff headcount"] },
      { n: "4", tone: "rose", t: "Owner PIN Gate", b: ["Owner reviews & confirms via PIN 2468", "JanAI Café queue for feature-phone shops", "Exports Tally XML, Excel & GSTR-1 JSON"] },
    ];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      await addIconCard(s, {
        x: 0.55 + i * 3.10, y: 1.65, w: 2.94, h: 2.86,
        tone: st.tone, stepNum: st.n, title: st.t, bullets: st.b,
      });
    }

    addStyledTable(s, {
      x: 0.55, y: 4.74, w: 12.23, colW: [2.5, 2.2, 4.4, 3.13], rowH: 0.37,
      headers: ["Channel / Access", "Live Status", "Capability Delivered Today", "Language Parity"],
      rows: [
        ["Web App (/app) & Chat (/try)", { text: "LIVE NOW", bold: true, color: PDF.mint }, "Dashboard, IMS, trucks, return PIN pack & sample bill testing", "English, हिन्दी, ಕನ್ನಡ"],
        ["Telegram Bot & QR Login", { text: "LIVE NOW", bold: true, color: PDF.mint }, "Photo/PDF/voice intake + one-tap passwordless browser sign-in", "English, हिन्दी, ಕನ್ನಡ"],
        ["Compliance Inbox (hi@lekhaai.xyz)", { text: "LIVE NOW", bold: true, color: PDF.mint }, "Sorts vendor PDFs & govt alerts; deletes spam & OTPs immediately", "Auto-classified"],
        ["WhatsApp Cloud & JanAI Café", { text: "FLAGGED / LIVE", bold: true, color: PDF.gold }, "WhatsApp behind WHATSAPP_ENABLED (Meta review); JanAI /janai LIVE", "English, हिन्दी, ಕನ್ನಡ"],
      ],
    });
  }

  // SLIDE 4 — Real Field Proof (Vijaya 6/6 + Annapoorna + JanAI)
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Across 3 realistic demo shops, Lekha stops ₹1.80L highway fines, ₹54k bad ITC & ₹20k FSSAI penalties.",
      slideNum: 4, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Live Proof Across Three Shopkeepers: ", { text: "6 / 6 Planted Traps Caught", red: true }],
      "Vijaya Precision Works (Peenya CNC), Annapoorna Canteen (12 staff), and JanAI Café prove end-to-end depth."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 7.05, colW: [2.05, 1.35, 3.65], rowH: 0.60, fontSize: 9.2,
      headers: ["Vijaya Planted Mistake", "At Stake", "Verified Action Caught in Books"],
      rows: VIJAYA_TRAPS_6.map(([a, b, c]) => [a, { text: b, bold: true, color: PDF.crimson }, c]),
    });

    await addShotFrame(s, {
      x: 7.78, y: 1.64, w: 5.00,
      shotName: "owner_home",
      label: "/app — Vijaya Precision Works",
      caption: "Safe ITC ₹52,524 · Risk ₹54,000 · Payable ₹97,092 · 13 items flagged",
      tone: "mint",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.92, w: 12.23, h: 0.70, tone: "peach", icon: "LuBuilding2",
      title: "Two More Live Demos",
      text: "Annapoorna Canteen (12 staff): triggers ESI (not PF), Kaveri Dairy ₹88,200 s.43B(h) 45-day cutoff & ₹20,000 FSSAI Form D-1 mail alert. JanAI Café: offline kiosk queue + PIN 2468 receipt.",
    });
  }

  // SLIDE 5 — Technical Architecture (7 Lyzr Agents + Deterministic TS Core)
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "LLMs handle messy language and images; TypeScript computes 100% of taxes, dates and penalties.",
      slideNum: 5, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Architecture & AI Safety: ", { text: "7 Lyzr Agents + Zero AI Arithmetic", blue: true }],
      "Credit, e-way and return math moved out of prompts into unit-tested TypeScript modules (ADR-0002)."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.64, w: 3.85, h: 4.10, tone: "blue", icon: "LuCpu", badge: "Strict JSON",
      title: "7 Synced Lyzr Agents",
      bullets: [
        "1. Router (EN/HI/KN intent routing)",
        "2. Reader (photo & PDF bill vision)",
        "3. Verifier (re-checks unclear totals)",
        "4. Intake (clarification Q&A)",
        "5. Compliance Rules (49-rule cited RAG)",
        "6. Notice Triage (DRC-01B/C Part B)",
        "7. Compliance Inbox (hi@lekhaai.xyz)",
      ],
    });

    await addIconCard(s, {
      x: 4.60, y: 1.64, w: 4.05, h: 4.10, tone: "mint", icon: "LuScale", badge: "116 Unit Tests",
      title: "Deterministic TypeScript Core",
      bullets: [
        "Tax & IMS: ims.ts, blocked.ts, vendor.ts, payment.ts (integer paise)",
        "Truck Shield: eway.ts, penalty.ts (180d cutoff, 8h alerts, s.129)",
        "Returns & Notices: returns.ts, qrmp.ts, Rule 59(6) countdowns",
        "Compliance Library: 33 obligations across headcount & entity filters",
        "Hard abstention: sets sure=false and links FoSCoS/EPFO instead of guessing",
      ],
    });

    await addIconCard(s, {
      x: 8.85, y: 1.64, w: 3.93, h: 4.10, tone: "gold", icon: "LuDatabase", badge: "pgvector + Sarvam",
      title: "Storage, Voice & Cron Stack",
      bullets: [
        "Next.js 16 + Drizzle + Postgres with 768-dim vector + FTS fallback RAG",
        "Sarvam saaras:v4 (STT) + bulbul:v4-flash (TTS) in EN/HI/KN",
        "QStash 5-min crons check highway deadlines & daily due dates",
        "IMAP poller ingests hi+alias@lekhaai.xyz mail & drops OTPs/spam",
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.92, w: 12.23, h: 0.68, tone: "navy", icon: "LuLock",
      title: "Synchronized End-to-End",
      text: "Lyzr Studio cloud agents match src/agents/defs.ts 1:1 (7 active agents verified) with zero legacy duplicate roles left behind.",
    });
  }

  // SLIDE 6 — Live Eval Proof + Honest Prototype Scope
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Every metric below comes from runnable open benchmarks in scripts/eval.ts; portal steps are explicitly badged.",
      slideNum: 6, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Verified Evals & ", { text: "Honest Prototype Boundaries", mint: true }],
      "Judges inspect real test telemetry on /evals and trigger intentional GSTN failures on /mock-portal."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 6.70, colW: [2.30, 1.45, 2.95], rowH: 0.44, fontSize: 9.2,
      headers: ["Eval Suite", "Measured", "Target & Meaning"],
      rows: [
        ["gauntlet (Vijaya traps)", { text: ev.gauntletCaught, bold: true, color: PDF.mint }, "Target 6/6 — All planted mistakes caught"],
        ["notices.math", { text: ev.noticesMath, bold: true, color: PDF.mint }, "Target 10/10 — Exact Part B & DRC-03 math"],
        ["rules.retrieval", { text: ev.rulesRetrieval, bold: true, color: PDF.mint }, "Target 24/24 — Vector + FTS hit@4"],
        ["rules.compliance", { text: ev.complianceRetrieval, bold: true, color: PDF.mint }, "Target 16/16 — 33-law retrieval hit@4"],
        ["bills.read (50 bills)", { text: `${ev.billsAcc} (${ev.billsP95})`, bold: true, color: PDF.mint }, `0 faded guesses · ${ev.billsFaded} blurry caught`],
        ["Playwright + Vitest", { text: "9/9 E2E · 116 Unit", bold: true, color: PDF.mint }, "Full app & i18n parity verified clean"],
      ],
    });

    await addIconCard(s, {
      x: 7.45, y: 1.64, w: 5.33, h: 2.15, tone: "mint", icon: "LuCircleCheck",
      title: "100% Real & Live Today",
      body: "Lyzr 7-agent pipeline, PDF-to-vision bill reading, 49-rule vector RAG, 33 statutory dates, hi@ mail poller, Sarvam voice, GSTR-2B file parsing, and Tally XML/Excel/JSON export packs.",
    });
    await addIconCard(s, {
      x: 7.45, y: 3.96, w: 5.33, h: 2.15, tone: "gold", icon: "LuTriangleAlert", badge: "Clearly Badged",
      title: "Simulated Portal Boundaries",
      body: "GST portal ARN submissions, demo GSTR-2B fetch button & e-way numbers run on SIMULATED MOCK GST PORTAL (/mock-portal) behind a clean GSP-ready adapter; WhatsApp waits on Meta review.",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 6.24, w: 12.23, h: 0.42, tone: "blue", icon: "LuSearchCheck",
      title: "Inspect Live",
      text: "Open /evals, /judges and /mock-portal in any browser to verify every number in real time.",
    });
  }

  // SLIDE 7 — Direct-to-MSME Pricing & Inclusion
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Priced for a local shopkeeper: avoiding just one ₹3,825 s.17(5) error funds nine months of Lekha Pro.",
      slideNum: 7, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Unit Economics & Inclusion: ", { text: "₹0 Free · ₹400/mo Lekha Pro", mint: true }],
      "Built directly for small shopkeepers and cash businesses — including feature-phone inclusion via JanAI Café."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.66, w: 4.15, h: 3.10, tone: "slate", icon: "LuWallet", badge: "Free Forever",
      title: "Lekha Free", metric: "₹0 / month",
      bullets: [
        "Up to 10 bills checked each month",
        "Full 33-law calendar & alerts",
        "EN/HI/KN GST rules chat + exports",
      ],
    });
    await addIconCard(s, {
      x: 4.90, y: 1.66, w: 4.35, h: 3.10, tone: "blue", icon: "LuShieldCheck", badge: "₹4,200 / year",
      title: "Lekha Pro", metric: "₹400/mo (₹350/mo yearly)",
      bullets: [
        "Unlimited bills, 2026 IMS & e-way shield",
        "Sarvam EN/HI/KN voice + hi@ mail inbox",
        "Tally XML, Excel & GSTR-1 CA packs",
      ],
    });

    await addShotFrame(s, {
      x: 9.45, y: 1.66, w: 3.33,
      shotName: "janai_kiosk",
      label: "/janai — Assisted Mode",
      caption: "Owner consent + PIN 2468 receipt",
      tone: "gold",
    });

    addStyledTable(s, {
      x: 0.55, y: 4.98, w: 12.23, colW: [3.2, 4.5, 4.53], rowH: 0.45, fontSize: 9.5,
      headers: ["Segment Served", "How They Adopt Lekha", "Immediate Financial Impact"],
      rows: [
        ["Small Manufacturers (Peenya CNC)", "Owner forwards vendor mail/Telegram photos", "Protects ₹54k+ unfiled ITC & prevents ₹1.80L highway stops"],
        ["Retail & Eaters (Hardware / Canteen)", "Hindi/Kannada UI + 33-law due-date calendar", "Stops ₹20,000 FSSAI Form D-1 & 45-day MSME 43B(h) losses"],
        ["No-Smartphone Shopkeepers", "JanAI Café helper queues bills offline", "Zero exclusion — owner confirms with 4-digit PIN & gets receipt"],
      ],
    });
  }

  // SLIDE 8 — Try It Live Right Now
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Team wrapchiktech · All demo shops use PIN 2468 · Verified across Desktop, Mobile & Hindi/Kannada.",
      slideNum: 8, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Experience Lekha Live: ", { text: "Scan or Open Any Demo Workspace", blue: true }],
      "Four public entry points let judges test live OCR, voice/chat, traps, and simulated GSTN failures immediately."
    );

    await addQrCard(s, {
      x: 0.55, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/demo?as=owner",
      title: "Vijaya Owner App",
      subtitle: "Peenya CNC · 6/6 traps\nIMS, Trucks & Return\nlekhaai.xyz/demo?as=owner",
      pinLabel: "Demo PIN: 2468",
    });
    await addQrCard(s, {
      x: 3.70, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/try",
      title: "Live Bot & Web Chat",
      subtitle: "Send bill or ask in EN/HI/KN\nIncludes @LekhaaiBot\nlekhaai.xyz/try",
      pinLabel: "Try sample bills inside",
    });

    addStyledTable(s, {
      x: 6.86, y: 1.66, w: 5.92, colW: [2.25, 3.67], rowH: 0.55, fontSize: 9.5,
      headers: ["Live Demo Route", "What Judges Can Verify"],
      rows: [
        [{ text: "/demo?as=owner", bold: true, color: PDF.blue }, "Vijaya Precision Works: IMS, 8h truck, DRC-01C & Tally export"],
        [{ text: "/demo?as=canteen", bold: true, color: PDF.blue }, "Annapoorna Canteen: 12 staff ESI/PF, 43B(h) & ₹20k FSSAI alert"],
        [{ text: "/demo?as=janai", bold: true, color: PDF.blue }, "JanAI Café assisted kiosk: spoken consent + offline queue + PIN"],
        [{ text: "/story", bold: true, color: PDF.blue }, "Interactive narrated month showing before/after compliance relief"],
        [{ text: "/evals & /judges", bold: true, color: PDF.blue }, "Live test scorecard, 7 Lyzr agents & deterministic code map"],
        [{ text: "/mock-portal", bold: true, color: PDF.blue }, "Inject GSTN failures & watch clean queue recovery"],
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.98, w: 12.23, h: 0.64, tone: "mint", icon: "LuQrCode",
      title: "Submission Ready",
      text: "Built by Team wrapchiktech on Next.js 16, 7 synced Lyzr Agents, Sarvam Voice, Postgres pgvector & deterministic TypeScript.",
    });
  }

  return await finalizePdfDeck(pres, "01_Lekha_Executive_Complete_Deck.pptx", "Lekha.ai Choice 1 — Executive");
}
