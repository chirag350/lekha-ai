/**
 * Deck 4: 8-Slide Technical & AI Architecture Deep-Dive
 * Tailored for engineering, AI-track, and system-design jury Q&A.
 */
import {
  pptxgen, HIGHLIGHTER_THEME, H_PAL as P,
  addCard, addPill, addScreenMockup, addHeader, registerStandardMasters, saveThemed,
} from "./shared.mjs";

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.title = "Lekha.ai — Technical & AI Jury Deep-Dive";
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  registerStandardMasters(pres);

  // SLIDE 1 — ENGINEERING TITLE & NON-NEGOTIABLE INVARIANTS
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Frame architectural discipline around ADR-0001 & ADR-0002: AI never invents financial facts or statutory dates; every calculation is pure deterministic TypeScript.");
    addPill(s, { x: 0.58, y: 0.52, w: 4.1, h: 0.34, text: "ENGINEERING & AI DEEP-DIVE · PS 3.1", fill: P.band2, color: P.mark, fontSize: 9.5, border: P.lineDark });
    s.addText("How Lekha.ai Makes Small-Business AI Auditable, Safe & Deterministic", {
      x: 0.58, y: 1.08, w: 12.1, h: 1.15, isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 32, bold: true, color: P.white,
    });
    s.addText("Architectural Decisions (ADR-0001 & ADR-0002), 10-Agent Orchestration, Vision Cross-Checking, Hybrid pgvector RAG & Security Guardrails.", {
      x: 0.58, y: 2.34, w: 11.5, h: 0.5, isTextBox: true, margin: 0, fontSize: 13.5, color: P.mutedLight,
    });

    const adrs = [
      { n: "INVARIANT 01", t: "Zero AI Arithmetic", d: "All GST totals, ITC 4A/4D splits, s.17(5) blocks, 180-day challan checks, notice day clocks, and IT/PF/FSSAI due dates execute in unit-tested TypeScript (src/gst/, src/compliance/)." },
      { n: "INVARIANT 02", t: "Zero Invented GSTR-2B Data", d: "Supplier filing status is strictly read from uploaded GSTR-2B JSON or clearly labelled demo seeds (isDemo) — never fabricated by LLM inference." },
      { n: "INVARIANT 03", t: "Domain-Split Escalation", d: "Tax uncertainty sets sure: false and recommends checking with a qualified CA. Regulatory & licensing uncertainty (FSSAI, Shops Act, Labour, Udyam, IEC) links directly to official portals." },
      { n: "INVARIANT 04", t: "Manual Control & Audit Trigger", d: "Inline bill edits, custom deadlines & pause toggles preserve human ownership. Postgres triggers enforce append-only audit_log immutability." },
    ];
    adrs.forEach((a, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const ax = 0.58 + col * 6.24, ay = 3.12 + row * 1.94;
      addCard(s, { x: ax, y: ay, w: 5.93, h: 1.74, fill: P.darkCard, border: P.lineDark, radius: 0.14 });
      s.addText(a.n, { x: ax + 0.2, y: ay + 0.14, w: 2.5, h: 0.24, isTextBox: true, margin: 0, fontSize: 9.5, bold: true, color: P.mark });
      s.addText(a.t, { x: ax + 0.2, y: ay + 0.4, w: 5.5, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.white });
      s.addText(a.d, { x: ax + 0.2, y: ay + 0.8, w: 5.5, h: 0.82, isTextBox: true, margin: 0, fontSize: 10.6, color: P.mutedLight });
    });
  }

  // SLIDE 2 — 10-AGENT TOPOLOGY & JSON CONTRACTS
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Detail the exact 7 Lyzr agents + deterministic TypeScript engine, their strict zod JSON contracts, and automatic Gemini/OpenAI fallback via src/agents/run.ts.");
    addHeader(s, { kicker: "MULTI-AGENT TOPOLOGY · src/agents/defs.ts", title: "10 single-responsibility agents behind strict zod JSON contracts" });

    const rows = [
      [{ text: "Agent", options: { fill: { color: P.band }, color: P.mark, bold: true, fontSize: 11 } },
       { text: "Primary Input", options: { fill: { color: P.band }, color: P.mark, bold: true, fontSize: 11 } },
       { text: "Structured Output & Code Boundary", options: { fill: { color: P.band }, color: P.mark, bold: true, fontSize: 11 } }],
      ["01 Router", "Text / Voice / Media", "Classifies intent (compliance, inbox, ask_rule, bill, sale, eway, return, delete) cleanly without tool hallucination."],
      ["02 Reader & 03 Verifier", "Bill Photo / PDF", "Independent dual-pass extraction (GSTINs, inv no, date, items, tax); mismatches populate questions[] instead of guessing."],
      ["04 Intake", "Owner sale text", "Structures line descriptions, quantities & HSN without inventing unit rates."],
      ["05 Credit & 06 Truck", "Check state + language", "Drafts polite supplier payment chase (held until OK) & Highway 8h/Part-B alerts."],
      ["07 Return", "GSTR-3B diff summary", "Plain-language explanation of month-over-month return & credit deltas in EN / HI / KN."],
      ["08 Compliance Rules", "Question + Top-6 pgvector", "Returns cited rule IDs, domain ('tax_accounting'|'regulatory_licensing'|'general') & official portal_hint."],
      ["09 Notice & 10 Inbox", "Notice PDF / Forwarded Mail", "Part-B reply draft using zero invented rupees; email triage categorizing done vs act_now while dropping OTPs."],
    ].map((r, idx) => idx === 0 ? r : [
      { text: r[0], options: { fill: { color: idx % 2 ? P.white : P.ground }, bold: true, fontSize: 10.5, color: P.ink } },
      { text: r[1], options: { fill: { color: idx % 2 ? P.white : P.ground }, fontSize: 10.5, color: P.blue } },
      { text: r[2], options: { fill: { color: idx % 2 ? P.white : P.ground }, fontSize: 10.5, color: P.ink2 } },
    ]);
    s.addTable(rows, { x: 0.58, y: 1.24, w: 12.17, h: 4.5, colW: [2.45, 2.55, 7.17], border: { type: "solid", color: P.line, pt: 1 }, margin: [0.06, 0.1, 0.06, 0.1], valign: "middle" });

    addCard(s, { x: 0.58, y: 5.92, w: 12.17, h: 0.9, fill: P.markSoft, border: P.mark, radius: 0.12 });
    s.addText("Provider Resilience: Every agent executes in Lyzr Studio (scripts/lyzr-setup.ts) with automatic fallback to Gemini / OpenAI-compatible runtime + latency logging for /live.", {
      x: 0.78, y: 5.98, w: 11.77, h: 0.78, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 11, bold: true, color: P.ink,
    });
  }

  // SLIDE 3 — DUAL-PASS VISION PIPELINE & INLINE MANUAL OVERRIDES
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Show how we handle noisy Indian thermal receipts and handwritten bills without hallucinating numbers.");
    addHeader(s, { kicker: "VISION PIPELINE · src/agents/vision.ts", title: "Dual-pass OCR + inline field edits = zero silent corruption" });

    const steps = [
      ["Step 1 · Reader Pass", "Extracts kind, party GSTIN, invoiceNo, date, HSN items, taxable & CGST/SGST/IGST.", P.blueSoft, P.blue],
      ["Step 2 · Verifier Pass", "Second independent model re-reads high-risk key fields (invoiceNo, GSTIN, totals).", P.amberSoft, P.amber],
      ["Step 3 · Code Validator", "Deterministic gstinCheckChar, arithmetic cross-check, GST 2.0 rate check & duplicate check.", P.safeSoft, P.safe],
      ["Step 4 · Ask or Edit", "Any conflict -> single Yes/Fix card in chat OR inline manual edit form on /app/bills/[id].", P.markSoft, P.ink],
    ];
    steps.forEach(([t, d, bg, col], i) => {
      const sx = 0.58 + i * 3.09;
      addCard(s, { x: sx, y: 1.28, w: 2.91, h: 2.05, fill: P.white, border: P.line, radius: 0.14 });
      addPill(s, { x: sx + 0.16, y: 1.44, w: 2.1, h: 0.28, text: t, fill: bg, color: col, fontSize: 9.2 });
      s.addText(d, { x: sx + 0.16, y: 1.84, w: 2.59, h: 1.32, isTextBox: true, margin: 0, fontSize: 10.8, color: P.ink2 });
    });

    addScreenMockup(s, { x: 0.58, y: 3.54, w: 5.15, shotName: "owner_bills", urlLabel: "/app/bills · Problem flags & inline override ready" });
    addCard(s, { x: 6.0, y: 3.54, w: 6.75, h: 3.28, fill: P.band, border: null, radius: 0.16 });
    s.addText("Evaluated on 50 Synthetic + Real Thermal/Faded Bills", { x: 6.26, y: 3.74, w: 6.2, h: 0.36, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.mark });
    s.addText(
      [
        "100% bill-key rule pass (50/50) across standard, IGST, faded, thermal & mixed inputs",
        "Sampled 10-bill live AI vision eval: 100% field accuracy, p50 10.6s, p95 12.0s (< 15s SLA)",
        "0 wrong guesses on intentionally faded invoice numbers (strictly flagged needs_info)",
        "Manual inline form (editBillManually) logs session-verified change to immutable audit_log",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 9 } })),
      { x: 6.26, y: 4.24, w: 6.2, h: 2.38, isTextBox: true, margin: 0, fontSize: 11.2, color: P.white }
    );
  }

  // SLIDE 4 — HYBRID RAG + DOMAIN-SPLIT ESCALATION ENGINE
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Explain how findRules() combines pgvector cosine similarity with sanitized full-text search fallback, and how classifyQuestionDomain() stops non-tax questions from reaching accountants.");
    addHeader(s, { kicker: "RAG & ROUTING · src/agents/rag.ts & ask.ts", title: "48 sourced rules, FTS fallback & portal-aware escalation" });

    addCard(s, { x: 0.58, y: 1.28, w: 5.9, h: 5.54, fill: P.white, border: P.line, radius: 0.16 });
    s.addText("1. Hybrid Retrieval Pipeline (k = 6)", { x: 0.82, y: 1.46, w: 5.4, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.ink });
    s.addText(
      [
        "48 dated rules in gst_rules covering CGST/IGST, s.17(5), 180-day e-way, DRC-01B/C, FSSAI tiers & Form D1 penalties, Udyam MSME, Shops Act & Fire/Pollution NOC.",
        "Primary: 768-dim pgvector embedding similarity (<=> distance).",
        "Resilient Fallback: Sanitized websearch_to_tsquery / plainto_tsquery full-text search when embeddings are unavailable.",
        "Strict Citation Guard: If cited[] codes returned by the agent aren't inside the retrieved top-k set, sure is forced to false.",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 9 } })),
      { x: 0.82, y: 1.94, w: 5.4, h: 4.6, isTextBox: true, margin: 0, fontSize: 11.2, color: P.ink2 }
    );

    addCard(s, { x: 6.75, y: 1.28, w: 6.0, h: 5.54, fill: P.band, border: null, radius: 0.16 });
    s.addText("2. Deterministic Escalation Router (ask.ts)", { x: 7.0, y: 1.46, w: 5.5, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.mark });

    const routes = [
      { dom: "tax_accounting", dest: "Qualified CA Fallback (sure: false)", ex: "GST rate disputes, ITC reversal edge cases, TDS deduction rates", col: P.blueSoft },
      { dom: "regulatory_licensing", dest: "Official Regulator Portal (Direct Link)", ex: "FSSAI -> foscos.fssai.gov.in · Labour -> labour.gov.in · Trade/NOC -> nsws.gov.in", col: P.safeSoft },
      { dom: "general", dest: "Honest 'Outside Rulebook' Reply", ex: "Weather, trivia or personal queries -> refuses politely without escalation", col: P.amberSoft },
    ];
    routes.forEach((r, i) => {
      const ry = 2.0 + i * 1.54;
      addCard(s, { x: 7.0, y: ry, w: 5.5, h: 1.36, fill: P.darkCard, border: P.lineDark, radius: 0.12 });
      s.addText(`${r.dom}  ->  ${r.dest}`, { x: 7.2, y: ry + 0.14, w: 5.1, h: 0.32, isTextBox: true, margin: 0, fontSize: 12, bold: true, color: r.col });
      s.addText(r.ex, { x: 7.2, y: ry + 0.54, w: 5.1, h: 0.68, isTextBox: true, margin: 0, fontSize: 10.6, color: P.mutedLight });
    });
  }

  // SLIDE 5 — COMPLIANCE SCHEDULE ENGINE & EMAIL INBOX SECURITY
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Walk engineering judges through deterministic task generation and prompt-injection defense in Compliance Inbox.");
    addHeader(s, { kicker: "COMPLIANCE & SECURITY · src/compliance/", title: "Deterministic statutory calendar + privacy-hardened IMAP inbox" });

    addScreenMockup(s, { x: 0.58, y: 1.28, w: 5.55, shotName: "owner_inbox", urlLabel: "/app/compliance/inbox · verified email triage" });

    addCard(s, { x: 6.4, y: 1.28, w: 6.35, h: 5.54, fill: P.white, border: P.line, radius: 0.16 });
    s.addText("Security & Scheduling Engineering", { x: 6.66, y: 1.48, w: 5.83, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: P.ink });
    const sec = [
      ["Zero Prompt-Injection on Untrusted Mail", "All forwarded bodies are isolated in delimited untrusted blocks; schema outputs only structured refs, due dates & urgency — never executable actions."],
      ["OTP & Promo Data Minimization", "One-time passwords matching login patterns are discarded immediately pre-storage; marketing emails are deleted right after summary marking."],
      ["Custom Tasks & syncTasks() Safety", "User-created CUSTOM tasks survive statutory calendar re-syncs without overwrite; businesses can pause alerts globally via reminders_paused."],
      ["Proactive Chron Scheduler (QStash)", "Runs every 5m across timezones (IST) checking D-7, D-1, overdue & 8h highway alerts while skipping paused accounts cleanly."],
    ];
    sec.forEach(([t, d], i) => {
      const sy = 1.98 + i * 1.18;
      s.addText(t, { x: 6.66, y: sy, w: 5.83, h: 0.28, isTextBox: true, margin: 0, fontSize: 12.2, bold: true, color: P.blue });
      s.addText(d, { x: 6.66, y: sy + 0.3, w: 5.83, h: 0.78, isTextBox: true, margin: 0, fontSize: 10.6, color: P.ink2 });
    });
  }

  // SLIDE 6 — RELIABILITY, PORTAL RECOVERY & JANAI SECURITY
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes("Explain how we survive flaky Indian mobile networks, portal downtime, and shared kiosk access.");
    addHeader(s, { kicker: "RESILIENCE & ACCESS CONTROL", title: "Built for real faults: outbox retries, portal outage queue & kiosk PIN", dark: true });

    const boxes = [
      { t: "1. Transactional Outbox & Webhook Idempotency", d: "Telegram/WhatsApp sends retry with backoff on network failures; inbound message IDs deduplicate webhook redeliveries cleanly.", c: P.mark },
      { t: "2. Portal-Down Recovery (/mock-portal)", d: "Swappable src/portal/ simulates GSTN outages cleanly. Return approvals persist immediately and auto-complete filing ARN once the portal recovers.", c: P.blueSoft },
      { t: "3. Append-Only Audit Log Triggers (guards.sql)", d: "Postgres triggers block silent UPDATE/DELETE mutations on audit_log except explicit GDPR-style owner erasure or labelled demo resets.", c: P.safeSoft },
      { t: "4. JanAI Café PIN & Assisted Attribution", d: "Every operator action runs inside assistContext recording BOTH operatorId + onBehalfOf ownerId + PIN verification timestamp (5-try lockout).", c: P.amberSoft },
    ];
    boxes.forEach((b, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = 0.58 + col * 6.24, by = 1.32 + row * 2.68;
      addCard(s, { x: bx, y: by, w: 5.93, h: 2.42, fill: P.darkCard, border: P.lineDark, radius: 0.16 });
      s.addText(b.t, { x: bx + 0.26, y: by + 0.24, w: 5.4, h: 0.42, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: b.c });
      s.addText(b.d, { x: bx + 0.26, y: by + 0.8, w: 5.4, h: 1.4, isTextBox: true, margin: 0, fontSize: 12, color: P.white });
    });
  }

  // SLIDE 7 — VERIFICATION PYRAMID & MEASURED EVALS
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes("Show every automated test gate running before release: Vitest, TypeScript, ESLint, Playwright E2E, Offline + Live AI Evals.");
    addHeader(s, { kicker: "QUALITY ASSURANCE · CI / EVAL LEDGER", title: "Four test layers verified end-to-end before production release" });

    addScreenMockup(s, { x: 0.58, y: 1.26, w: 5.85, shotName: "ca_evals", urlLabel: "/evals · persisted Postgres eval_runs" });

    addCard(s, { x: 6.72, y: 1.26, w: 6.03, h: 2.95, fill: P.white, border: P.line, radius: 0.14 });
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Hours / mo", labels: ["With Lekha", "Accountant only", "Manual bag"], values: [5, 15, 20] }],
      {
        x: 6.86, y: 1.34, w: 5.75, h: 2.78, barDir: "bar", showTitle: true,
        title: "Owner monthly paperwork hours benchmark", titleFontFace: "+mn-lt", titleFontSize: 12, titleColor: P.ink,
        showLegend: false, showValue: true, dataLabelPosition: "outEnd", dataLabelColor: P.ink, dataLabelFontSize: 11,
        chartColors: [P.safe, P.amber, P.risk], catAxisLabelColor: P.ink, catAxisLabelFontSize: 10.5, valAxisMaxVal: 24,
        valGridLine: { color: P.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    const layers = [
      ["Unit + Parity (Vitest)", "6 files · 113/113 tests PASS (GST, compliance, cancel, ask routing, bot menus, EN/HI/KN key parity)"],
      ["Playwright E2E + Crawl", "9/9 E2E PASS (39.8s) + 32/32 HTTP 200 across EN/HI/KN, desktop & mobile with zero console/overflow errors"],
      ["Offline + Live AI Evals", "6/6 gauntlet · 40/40 rules/FSSAI retrieval · 10/10 notice math & drafts · 30/30 rule answers · 100% 10-bill sample"],
    ];
    layers.forEach(([t, d], i) => {
      const ly = 4.38 + i * 0.84;
      addCard(s, { x: 6.72, y: ly, w: 6.03, h: 0.74, fill: P.white, border: P.line, radius: 0.12 });
      s.addText(t, { x: 6.9, y: ly + 0.08, w: 2.1, h: 0.58, isTextBox: true, margin: 0, valign: "middle", fontSize: 11, bold: true, color: P.blue });
      s.addText(d, { x: 9.05, y: ly + 0.08, w: 3.55, h: 0.58, isTextBox: true, margin: 0, valign: "middle", fontSize: 9.8, color: P.ink2 });
    });
  }

  // SLIDE 8 — TECH STACK & LIVE JURY ENDPOINTS
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes("Give engineering judges exact file/route entrypoints to audit every claim live.");
    addHeader(s, { kicker: "STACK & AUDIT ENTRYPOINTS", title: "Built for hackathon clarity — swappable for national scale", dark: true });

    const stack = [
      ["Frontend & API", "Next.js 16 (App Router) · TypeScript · Tailwind v4 · next-intl (EN/HI/KN)"],
      ["AI & Voice", "7 Lyzr Agents + Deterministic TS Engine · Sarvam Saaras v4 STT & Bulbul v4 TTS · Gemini/OpenAI Vision"],
      ["Data & Infra", "Supabase Postgres + pgvector · Drizzle ORM · Upstash QStash · IMAPFlow"],
      ["Testing & QA", "Vitest (113 tests) · Playwright E2E · Promptfoo · Programmatic Eval Runner"],
    ];
    stack.forEach(([k, v], i) => {
      const sy = 1.32 + i * 1.18;
      addCard(s, { x: 0.58, y: sy, w: 6.1, h: 1.0, fill: P.darkCard, border: P.lineDark, radius: 0.12 });
      s.addText(k, { x: 0.8, y: sy + 0.12, w: 5.66, h: 0.26, isTextBox: true, margin: 0, fontSize: 11, bold: true, color: P.mark });
      s.addText(v, { x: 0.8, y: sy + 0.42, w: 5.66, h: 0.46, isTextBox: true, margin: 0, fontSize: 11.5, color: P.white });
    });

    addScreenMockup(s, { x: 7.0, y: 1.32, w: 5.75, shotName: "live_feed", urlLabel: "lekhaai.vercel.app/live · real-time latency monitor", caption: "Live Projector Latency & Channel Stream", darkFrame: true });

    addCard(s, { x: 0.58, y: 6.12, w: 12.17, h: 0.72, fill: P.mark, border: null, radius: 0.12 });
    s.addText("Audit Routes:  /try   ·   /live   ·   /demo?as=owner   ·   /demo?as=accountant   ·   /demo?as=janai   ·   /mock-portal", {
      x: 0.8, y: 6.18, w: 11.73, h: 0.6, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: "Courier New", fontSize: 11.5, bold: true, color: P.ink,
    });
  }

  await saveThemed(pres, HIGHLIGHTER_THEME, "04_Technical_Jury_Architecture_DeepDive.pptx");
}

main().catch((e) => { console.error(e); process.exit(1); });
