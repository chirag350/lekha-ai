/**
 * Choice 3 (Engineering & AI-Safety Complete Deck, 8 slides):
 * Complete standalone hackathon pitch framed for technical & architectural judges:
 * Problem 3.1 -> Why Raw LLMs Fail -> 4-Layer Architecture + 7 Lyzr Agents ->
 * Dual-Pass OCR + 49-Rule Hybrid RAG -> Live Peenya & Canteen Proof ->
 * Eval Scorecard -> Pricing & Portal Scope -> Live Verification Entry.
 */
import {
  PDF,
  createPdfPresentation, addPdfChrome, addPdfTitle, addCoverSlide,
  addIconCard, addStyledTable, addShotFrame, addCalloutStrip, addQrCard, finalizePdfDeck,
} from "./pdf-style.mjs";
import { loadVerifiedEvalRows, LYZR_AGENTS_7, VIJAYA_TRAPS_6 } from "./deck-facts.mjs";

export async function build() {
  const TOTAL = 8;
  const ev = loadVerifiedEvalRows();
  const pres = createPdfPresentation({
    title: "Lekha.ai — Technical & AI-Safety Complete Pitch",
    subject: "7 Synced Lyzr Agents + Deterministic TypeScript + 49-Rule Vector RAG + Sarvam Voice",
  });

  // SLIDE 1 — Cover
  await addCoverSlide(pres, {
    kicker: "ENGINEERING-LED COMPLETE PITCH · TECH4BHARAT GAVS HACKATHON · PS 3.1",
    titleParts: [
      "Deterministic GST Compliance\nPowered by ",
      { text: "7 Lyzr Agents", blue: true },
    ],
    subtitle: "For Indian MSMEs losing 8–12% of profit to unfiled credits, truck blocks & 33 statutory dates. LLMs read photos, triage mail and cite rules in EN/HI/KN — while unit-tested TypeScript handles 100% of tax math.",
    highlights: [
      { stat: "100%", label: "Bill Field Accuracy", desc: `${ev.billsAcc} across 50 test invoices · ${ev.billsFaded} blurry/faded caught`, tone: "mint" },
      { stat: "7 + TS", label: "Split Responsibility", desc: "7 strict-JSON Lyzr agents + deterministic src/gst core", tone: "blue" },
      { stat: "24 / 24", label: "Vector RAG Hit@4", desc: `${ev.rulesRetrieval} GST rules · ${ev.complianceRetrieval} compliance laws`, tone: "gold" },
    ],
    metaPills: ["ADR-0001: Zero Invented Data", "ADR-0002: Zero LLM Arithmetic", "PIN 2468 Gate"],
    shotName: "judges_page",
    shotCaption: "/judges — Live Agent & Module Map",
    footerText: "Choice 3 (Engineering & Architecture Complete Deck) · Synchronized Lyzr Studio + Deterministic TypeScript",
    totalSlides: TOTAL,
  });

  // SLIDE 2 — The MSME Crisis & Why Naive Wrappers Break
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Chatbots hallucinate invoice digits and CGST arithmetic — Indian tax law needs exact paise math.",
      slideNum: 2, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Problem 3.1: ", { text: "Why Indian MSMEs & Naive Chatbots Both Fail", red: true }],
      "Owners lose ₹1,80,000 on highways & ~2,00,000 mismatch notices a year, while generic LLMs fail silently on tax math."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.65, w: 6.00, h: 2.38, tone: "rose", icon: "LuShieldAlert", badge: "MSME Pain",
      title: "15–20 Hrs/Mo Paperwork & Cash Traps",
      bullets: [
        "8–12% annual profit drag + ₹1,500–3,000/return manual CA cleanup",
        "2026 IMS mandates bill-by-bill Accept/Reject before Safe ITC is claimed",
        "180-day challans, 8h truck cutoffs & s.43B(h) 45d rules hit mid-week",
        "33 overlapping duties (TDS, ESI/PF headcount thresholds, FSSAI D-1)",
      ],
    });
    await addIconCard(s, {
      x: 6.75, y: 1.65, w: 6.03, h: 2.38, tone: "gold", icon: "LuCpu", badge: "AI Failure Modes",
      title: "Why Prompt-Only Agents Cannot Run Tax Law",
      bullets: [
        "Text-only PDF parsers read empty strings on scanned Indian thermal/ink bills",
        "Single-pass vision guesses faded invoice digits instead of asking the shopkeeper",
        "LLMs round GST paise wrongly, drift across dates & invent unfiled GSTR-2B status",
        "Unverified prompts invent licence rules instead of linking FoSCoS / EPFO",
      ],
    });

    addStyledTable(s, {
      x: 0.55, y: 4.24, w: 12.23, colW: [2.8, 4.7, 4.73], rowH: 0.48, fontSize: 9.5,
      headers: ["Risk Vector", "Naive LLM / Manual Approach", "Lekha.ai Architectural Solution"],
      rows: [
        ["Tax, Penalty & Due Dates", "LLM guesses ₹ sums & dates in prose", "100% deterministic TypeScript in integer paise (116 Vitest checks)"],
        ["Scanned & Faded Invoices", "OCR hallucinates missing invoice no.", "PDF-to-vision Reader + Verifier re-check + needs_info question"],
        ["Low-Confidence Legal Queries", "Fabricates state licence penalties", "Vector + FTS RAG sets sure=false and links FoSCoS / EPFO / CA"],
        ["Unauthorized Portal Filings", "Silent background state mutation", "Mandatory 4-digit Owner PIN (2468) + bilingual receipt trail"],
      ],
    });
  }

  // SLIDE 3 — Solution Workflow & 7 Synced Lyzr Agents
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Every legacy/duplicate agent was pruned — Lyzr Studio matches src/agents/defs.ts 1:1 (7 active agents).",
      slideNum: 3, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["7 Single-Responsibility Lyzr Agents ", { text: "+ Omnichannel Intake", blue: true }],
      "Web chat, Telegram bot (@LekhaaiBot), hi@lekhaai.xyz IMAP inbox & Sarvam EN/HI/KN voice feed one strict-JSON pipeline."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 7.80, colW: [1.95, 1.35, 4.50], rowH: 0.56, fontSize: 9.2,
      headers: ["Synced Agent", "Key", "Strict Contract Role"],
      rows: LYZR_AGENTS_7.map(([name, id, desc]) => [
        { text: name, bold: true, color: PDF.navy },
        { text: id, bold: true, color: PDF.blue },
        desc,
      ]),
    });

    await addIconCard(s, {
      x: 8.55, y: 1.64, w: 4.23, h: 2.38, tone: "mint", icon: "LuMic", badge: "Voice & Channels",
      title: "Sarvam Voice + Multi-Channel",
      bullets: [
        "saaras:v4 STT + bulbul:v4-flash TTS in EN, हिन्दी & ಕನ್ನಡ",
        "Web App, Telegram bot & JanAI Café LIVE; WhatsApp built behind flag",
        "Passwordless QR browser login via Telegram token",
      ],
    });
    await addIconCard(s, {
      x: 8.55, y: 4.18, w: 4.23, h: 2.38, tone: "blue", icon: "LuMail", badge: "Zero Retention",
      title: "hi@lekhaai.xyz Mail Pipeline",
      bullets: [
        "Shopkeepers get hi+alias forwarding addresses",
        "Extracts TRACES TDS, Udyam 43B(h) bills & FSSAI notices",
        "Discards spam & bank OTPs immediately after reading",
      ],
    });
  }

  // SLIDE 4 — Dual-Pass OCR & Hybrid RAG Deep Dive
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "49 dated GST/compliance rules & 33 laws power grounded RAG; ambiguous bills ask the shopkeeper cleanly.",
      slideNum: 4, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Zero Hallucination Pipeline: ", { text: "Dual-Pass OCR & 49-Rule Hybrid RAG", mint: true }],
      "Vision reads camera & PDF pages directly; hybrid vector search retrieves exact statutory citations."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.64, w: 6.00, h: 3.12, tone: "blue", icon: "LuCamera", badge: "pdf-to-vision",
      title: "Dual-Pass Bill Reading (Reader + Verifier)",
      bullets: [
        "PDFs bypass brittle text extraction and go straight to vision so scanned invoices never read blank",
        "Pass 1 (Reader): extracts GSTIN, invoice no., taxable value, CGST/SGST/IGST & line items",
        "Deterministic math audit checks state codes & GSTIN Luhn/checksum",
        "Pass 2 (Verifier): re-reads only low-confidence fields; marks status needs_info if unreadable",
        `Verified on 50 test bills: ${ev.billsAcc} field accuracy, 0 faded guesses`,
      ],
    });

    await addIconCard(s, {
      x: 6.78, y: 1.64, w: 6.00, h: 3.12, tone: "mint", icon: "LuSearchCheck", badge: "768-dim + FTS",
      title: "Hybrid Vector + Full-Text RAG (49 Rules)",
      bullets: [
        "49 sourced statutory rules in Postgres pgvector (gst_rules) spanning CGST/IGST, IMS, e-way, 43B(h), FSSAI & labour",
        "33 compliance obligations in compliance/library.ts with headcount & threshold filters",
        "Vector cosine search with automatic FTS SQL fallback for resilience",
        "Abstains safely (sure=false) & links FoSCoS / labour.gov.in when out of scope",
        `Verified: ${ev.rulesRetrieval} GST hit@4 · ${ev.complianceRetrieval} compliance hit@4`,
      ],
    });

    addStyledTable(s, {
      x: 0.55, y: 4.96, w: 12.23, colW: [2.7, 3.8, 5.73], rowH: 0.45, fontSize: 9.4,
      headers: ["Deterministic Engine Folder", "Modules Preserved & Verified", "Exact Arithmetic Guarantee"],
      rows: [
        ["src/gst/credit + ims", "ims.ts · blocked.ts · vendor.ts · payment.ts", "Integer paise ITC, s.17(5), Rule 37 180d & supplier Green/Amber/Red trust"],
        ["src/gst/eway + penalty", "eway.ts · penalty.ts · /t/[token]", "180-day challan cutoff, 8h highway alerts & s.129 200% penalty computation"],
        ["src/gst/returns + notices", "returns.ts · qrmp.ts · notices.ts · library.ts", "GSTR-1/3B/QRMP draft, DRC-01C reconciliation, Rule 59(6) & Tally/XLSX/JSON packs"],
      ],
    });
  }

  // SLIDE 5 — Product & Field Proof Across 3 Workspaces
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "All 6 planted Peenya errors, Annapoorna ₹20k FSSAI risk & JanAI offline kiosk work end-to-end today.",
      slideNum: 5, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Field Verification: ", { text: "6/6 Traps Caught + Bilingual UI + Mail Inbox", red: true }],
      "Real demo businesses let judges trace every tax figure back to underlying invoices and statutory citations."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 6.75, colW: [1.95, 1.30, 3.50], rowH: 0.56, fontSize: 9.1,
      headers: ["Vijaya Gauntlet Case", "Impact", "Deterministic Outcome"],
      rows: VIJAYA_TRAPS_6.map(([a, b, c]) => [a, { text: b, bold: true, color: PDF.crimson }, c]),
    });

    await addShotFrame(s, {
      x: 7.48, y: 1.64, w: 5.30,
      shotName: "owner_return",
      label: "/app/return/2026-11 — Verified Drilldown & Exports",
      caption: "₹8,31,200 sales · ₹52,524 safe ITC · ₹97,092 cash tax · Tally XML/Excel/JSON",
      tone: "blue",
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.90, w: 12.23, h: 0.70, tone: "peach", icon: "LuUsers",
      title: "Annapoorna Canteen & JanAI Café",
      text: "Canteen (12 staff) suppresses PF noise, alerts ESI (15th), catches ₹88,200 s.43B(h) & ₹20k FSSAI D-1. JanAI adds EN/HI/KN consent, offline queue & PIN 2468 receipt.",
    });
  }

  // SLIDE 6 — Live Eval Scorecard (Direct Chart & Table from evals/results/latest.json)
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Reproducible quality telemetry in scripts/eval.ts — every suite prints real counts on /evals.",
      slideNum: 6, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Measurable Proof: ", { text: "Live Eval Harness & Test Coverage", mint: true }],
      `Full test run (evals/results/latest.json · run ${ev.runId}) + 116 Vitest unit tests + 9 Playwright E2E flows.`
    );

    await addShotFrame(s, {
      x: 0.55, y: 1.64, w: 5.90,
      shotName: "evals_page",
      label: "/evals — Live Scorecard",
      caption: "Run pnpm eval or open /evals anytime to inspect case-by-case verdicts",
      tone: "mint",
    });

    addStyledTable(s, {
      x: 6.65, y: 1.64, w: 6.13, colW: [2.25, 1.55, 2.33], rowH: 0.45, fontSize: 9.3,
      headers: ["Suite / Check", "Observed Result", "Target / Scope"],
      rows: [
        ["gauntlet (Vijaya)", { text: ev.gauntletCaught, bold: true, color: PDF.mint }, "6/6 planted traps caught"],
        ["notices.math", { text: ev.noticesMath, bold: true, color: PDF.mint }, "10/10 exact notice reconciliation"],
        ["rules.retrieval", { text: ev.rulesRetrieval, bold: true, color: PDF.mint }, "24/24 vector + FTS hit@4"],
        ["rules.compliance", { text: ev.complianceRetrieval, bold: true, color: PDF.mint }, "16/16 statutory laws hit@4"],
        ["bills.key (50 cases)", { text: ev.billsKey, bold: true, color: PDF.mint }, "GSTIN & tax checksums valid"],
        ["bills.read (vision)", { text: ev.billsAcc, bold: true, color: PDF.mint }, `${ev.billsP95} p95 · 0 faded guesses`],
        ["rules.answers & drafts", { text: `${ev.rulesAnswers} · ${ev.noticesDrafts}`, bold: true, color: PDF.mint }, "Abstention & Part B safety"],
        ["Vitest + Playwright E2E", { text: "116 Unit · 9/9 E2E", bold: true, color: PDF.mint }, "TS check, ESLint & full flows pass"],
      ],
    });
  }

  // SLIDE 7 — MSME Business Model & Honest Portal Boundaries
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Clean boundary design lets Lekha swap Simulated Mock GST Portal adapters for licensed GSP APIs in days.",
      slideNum: 7, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Economics & Scope: ", { text: "₹0 / ₹400 Pricing & Clean GSP Boundary", blue: true }],
      "Affordable direct-to-MSME pricing backed by radical honesty on simulated GSTN portal steps."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.62, w: 3.90, h: 2.02, tone: "slate", icon: "LuWallet", badge: "Free Tier",
      title: "Lekha Free", metric: "₹0 / month",
      body: "10 bills/mo + 33-law calendar, reminders & EN/HI/KN GST Q&A.",
    });
    await addIconCard(s, {
      x: 4.65, y: 1.62, w: 4.10, h: 2.02, tone: "blue", icon: "LuShieldCheck", badge: "₹4,200 / yr",
      title: "Lekha Pro", metric: "₹400/mo (₹350/mo yr)",
      body: "Unlimited bills, IMS, 8h truck alerts, Sarvam voice, hi@ mail & Tally XML.",
    });
    await addIconCard(s, {
      x: 8.95, y: 1.62, w: 3.83, h: 2.02, tone: "gold", icon: "LuTriangleAlert", badge: "Honest Badge",
      title: "Simulated Portal", metric: "/mock-portal",
      body: "ARNs & demo 2B button run on SIMULATED MOCK GST PORTAL; real 2B upload runs live.",
    });

    await addShotFrame(s, {
      x: 0.55, y: 3.80, w: 3.68,
      shotName: "mock_portal",
      label: "/mock-portal — Resilience",
      caption: "Simulate GSTN timeouts safely",
      tone: "rose",
    });

    addStyledTable(s, {
      x: 4.45, y: 3.80, w: 8.33, colW: [2.2, 2.7, 3.43], rowH: 0.54, fontSize: 9.2,
      headers: ["Component", "Current Status", "Path to Commercial Scale"],
      rows: [
        ["Core AI, RAG & Math", { text: "LIVE PRODUCTION CODE", bold: true, color: PDF.mint }, "Ready as-is; add regional state labour packs"],
        ["Telegram & Mail Inbox", { text: "LIVE TODAY", bold: true, color: PDF.mint }, "Already running per-shop hi+alias IMAP ingestion"],
        ["WhatsApp Cloud API", { text: "BUILT BEHIND FLAG", bold: true, color: PDF.gold }, "Flip WHATSAPP_ENABLED=true on Meta approval"],
        ["GSTN & NIC E-Way", { text: "SIMULATED ADAPTER", bold: true, color: PDF.crimson }, "Connect licensed GSP / NIC API credentials"],
      ],
    });
  }

  // SLIDE 8 — Judge Access & QR Links
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Team wrapchiktech · All code, ADR decisions, eval logs and demos live at lekhaai.xyz.",
      slideNum: 8, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Verify Everything Yourself: ", { text: "Live Apps, Evals & Tech Notes", blue: true }],
      "Every technical claim can be verified live with Demo PIN 2468 or direct API/scorecard pages."
    );

    await addQrCard(s, {
      x: 0.55, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/judges",
      title: "Technical Notes",
      subtitle: "7 synced agents + code map\n+ transparent scope notes\nlekhaai.xyz/judges",
      pinLabel: "Open /judges & /evals",
    });
    await addQrCard(s, {
      x: 3.70, y: 1.66, w: 2.95, h: 4.10,
      url: "https://lekhaai.xyz/demo?as=owner",
      title: "Vijaya Owner App",
      subtitle: "Test 6/6 traps, IMS,\ntrucks, DRC-01C & Tally export\nlekhaai.xyz/demo?as=owner",
      pinLabel: "Demo PIN: 2468",
    });

    addStyledTable(s, {
      x: 6.86, y: 1.66, w: 5.92, colW: [2.25, 3.67], rowH: 0.55, fontSize: 9.5,
      headers: ["Verification URL", "Engineering Artifact Shown"],
      rows: [
        [{ text: "/judges", bold: true, color: PDF.blue }, "Exact 7-agent roster, TS calculation map & real vs mock table"],
        [{ text: "/evals", bold: true, color: PDF.blue }, "Case-by-case latest run results from scripts/eval.ts"],
        [{ text: "/demo?as=owner", bold: true, color: PDF.blue }, "Peenya shop (Vijaya): 20 bills, e-way, DRC-01C & Tally XML"],
        [{ text: "/demo?as=canteen", bold: true, color: PDF.blue }, "Annapoorna Canteen: headcount filters & hi@ inbox parser"],
        [{ text: "/demo?as=janai", bold: true, color: PDF.blue }, "JanAI Café assisted kiosk: offline bill queue & PIN receipt"],
        [{ text: "/mock-portal", bold: true, color: PDF.blue }, "Interactive GSTN timeout & retry verification"],
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 5.98, w: 12.23, h: 0.64, tone: "navy", icon: "LuDatabase",
      title: "Architecture Sign-Off",
      text: "Next.js 16 · TypeScript · Lyzr Studio (7 synced agents) · Sarvam AI Voice · Supabase pgvector · Vitest + Playwright.",
    });
  }

  return await finalizePdfDeck(pres, "03_Lekha_Tech_Credibility_Complete_Deck.pptx", "Lekha.ai Choice 3 — Tech Complete");
}
