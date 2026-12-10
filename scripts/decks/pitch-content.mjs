/**
 * Unified 11-slide pitch narrative for Lekha.ai across all 5 visual designs.
 * Tailored for both Software Developer Judges and Chartered Accountant (CA) Judges.
 * Enforces ZERO raw API routes, URL path slugs, or source file paths anywhere.
 */

export const SLIDE_CONTENT = {
  brand: {
    name: "Lekha.ai",
    tagline: "Tech4Bharat GAVS Hackathon 2026 · PS 3.1 · Team wrapchiktech",
    urlDisplay: "lekhaai.vercel.app",
    qrUrl: "https://lekhaai.vercel.app",
  },

  s1_cover: {
    badge: "TECH4BHARAT GAVS 2026 · PS 3.1 · TEAM WRAPCHIKTECH",
    headlineA: "Send a Bill or Mail.",
    headlineB: "Stay Compliant on Time.",
    subtitle:
      "WhatsApp, Telegram & Web Compliance Clerk across GST, Income Tax, TDS, PF/ESI, FSSAI & shop licences — in English, Hindi & Kannada voice, with 100% owner PIN control.",
    pillStrip: "10 Specialist AI Agents · Deterministic Tax Math · Full Manual Override",
    metaChips: [
      ["Coverage", "GST, IT, TDS, PF/ESI & Licences"],
      ["Voice & Chat", "English · Hindi · Kannada (Sarvam AI)"],
      ["Verification", "6/6 Trap Gauntlet · 30/30 Rules Cited"],
      ["Pricing", "Free Starter · ₹399/mo Owner Plus"],
    ],
    shots: [
      { shot: "landing_hero", label: "Lekha.ai · Public Landing & Multi-Channel Intake" },
      { shot: "owner_home", label: "Lekha.ai · Shop Owner Command Desk" },
    ],
    notes:
      "Hook both developer and CA judges in 20 seconds: Lekha.ai turns everyday receipts, voice notes, and forwarded government tax emails into deterministic filings and on-time reminders — while the business owner and CA retain 100% manual sign-off.",
  },

  s2_problem: {
    kicker: "THE PROBLEM · BEYOND JUST GST",
    title: "One month of compliance blindness costs more than a CA retainer",
    anchorMetric: "₹2,34,000+",
    anchorTitle: "Single-Month Exposure at a 4-Machine Workshop",
    anchorSub: "₹54,000 frozen buyer credit + ₹1,80,000 highway penalty exposure in one typical operating cycle.",
    subMetrics: [
      ["15–20 hrs/mo", "Owner time lost sorting bills & chasing vendors"],
      ["₹100–200/day", "Uncapped late fees on FSSAI D1, TDS & PF/ESI"],
      ["8–12% margin", "Working capital eroded by avoidable penalties"],
    ],
    risks: [
      ["1", "Unfiled Supplier Credit Freeze (₹54,000)", "Under GSTR-2B & IMS matching, if one supplier misses GSTR-1, your buyer cash credit locks with zero alert."],
      ["2", "Highway E-Way Detention (₹1,80,000 s.129)", "Dispatching on a >180-day job-work challan or missing the 8-hour Part-B window triggers a 200% penalty."],
      ["3", "Blocked Input Credit & Faded Bills (₹3,825)", "Auto-guessing unreadable invoice digits or claiming s.17(5) canteen/motor bills triggers DRC-01B/C notices."],
      ["4", "Non-GST Obligations Ignored by Billing Tools", "Advance Tax, TDS deposits, PF/ESI, State PT, FSSAI Form D1 & Pollution renewals sit outside invoice apps."],
      ["5", "Urgent Government Notices Buried in Mail", "TRACES short-payment notices & licence expiries sit unread in crowded shop email inboxes."],
    ],
    notes:
      "Anchor the problem in real rupees CAs recognize immediately: GSTR-2B credit blocks, s.129 highway seizures, s.17(5) blocked credits, and non-GST statutory fines.",
  },

  s3_shift: {
    kicker: "THE PARADIGM SHIFT",
    title: "Software waits for typing. Lekha reads chaos — and asks first.",
    leftTitle: "Legacy Accounting Software & Generic AI",
    leftPoints: [
      ["Desktop entry bottleneck", "Shopkeepers hoard thermal receipts until the 18th; line items never match clean books."],
      ["Blind outside GST invoices", "Gives zero alerts for TDS due dates, PF/ESI challans, FSSAI Form D1, or Shop Act renewals."],
      ["AI chatbots hallucinate or punt", "LLMs fumble tax arithmetic or push simple FSSAI licensing questions onto your Chartered Accountant."],
      ["Zero protection mid-month", "Broken supplier filings and blocked s.17(5) claims surface only when notices arrive."],
    ],
    rightTitle: "Lekha.ai Active Compliance Clerk",
    rightPoints: [
      ["Drop photo, speak EN/HI/KN, or forward mail", "Dual-pass OCR and mail triage structure records cleanly as work happens every day."],
      ["All 8+ legal regimes + custom shop tasks", "Six plain onboarding questions build your full year calendar; owners add or pause reminders anytime."],
      ["Deterministic code + smart domain escalation", "Exact TypeScript math for every rupee; CAs handle tax grey areas while portals handle licensing."],
      ["100% owner control & 4-digit PIN gate", "Edit any extracted bill field inline before closing, review every table, and sign with your PIN."],
    ],
    notes:
      "Explain why existing billing suites fail informal micro-businesses and why generic LLM wrappers fail audit rigor.",
  },

  s4_compliance: {
    kicker: "OVERALL COMPLIANCE & EMAIL TRIAGE",
    title: "One schedule for GST, TDS, PF/ESI, FSSAI & compliance mail",
    leftShot: "owner_compliance",
    leftLabel: "Lekha.ai · Unified Compliance Schedule",
    leftTitle: "Every Statutory Regime + Manual Owner Control",
    leftDesc:
      "6 plain questions auto-generate dated GST, Income Tax, TDS, PF/ESI, PT, FSSAI & ROC reminders — plus owner-created custom deadlines, date rescheduling, and a one-tap pause switch.",
    rightShot: "owner_inbox",
    rightLabel: "Lekha.ai · Privacy-Hardened Mail Triage",
    rightTitle: "Dedicated Compliance Inbox",
    rightDesc:
      "Forward TRACES, EPFO, FSSAI, or Municipal emails once: auto-closes matching open tasks on proof of payment, drops OTPs immediately before saving, purges promos, and isolates untrusted bodies from prompt injection.",
    notes:
      "Show how Lekha.ai serves as a complete MSME compliance desk rather than a narrow GST-only bot.",
  },

  s5_protection: {
    kicker: "CA-GRADE AUDIT & RUPEE PROTECTION",
    title: "Isolates ₹54,000 unfiled credit & stops ₹1,80,000 road fines",
    leftShot: "owner_credit",
    leftLabel: "Lekha.ai · GSTR-2B Credit Health Vault",
    leftTitle: "Credit Guard · GSTR-2B Match & Vendor Hold",
    leftDesc:
      "Reconciles uploaded GSTR-2B JSON against shop purchases, separates safe vs. unfiled credit, enforces s.17(5) blocks, and drafts polite vendor follow-ups in English, Hindi, or Kannada.",
    rightShot: "owner_trucks",
    rightLabel: "Lekha.ai · Consignment & E-Way Guard",
    rightTitle: "Truck Shield · 180-Day Challan & 8h Alert",
    rightDesc:
      "Refuses e-way issuance on stale >180-day job-work challans, watches the 8-hour Part-B validity window, and generates zero-login driver share sheets.",
    notes:
      "Highlight concrete tax savings CAs and auditors look for immediately: real vendor-default hold rules and s.129 detention prevention.",
  },

  s6_roles: {
    kicker: "THREE TAILORED WORKSPACES",
    title: "Three distinct UIs for Owners, CAs & JanAI Community Kiosks",
    cards: [
      {
        shot: "owner_home",
        label: "Lekha.ai · Shop Owner Desk",
        badge: "WARM PAPER · SHOP OWNER",
        title: "Shop Owner Command Desk",
        desc: "Calm action radar surfaces urgent tasks first, lets owners manually edit any extracted bill field, and gates monthly approval behind a 4-digit PIN.",
      },
      {
        shot: "ca_clients",
        label: "Lekha.ai · Accountant Console",
        badge: "DEEP NAVY · CA WORKBENCH",
        title: "Accountant Practice Console",
        desc: "Worst-first risk ranking across 200+ MSMEs, tax escalation queue, DRC-01B/C & ASMT-10 notice drafting, plus Tally XML & Scrutiny ZIP export.",
      },
      {
        shot: "janai_kiosk",
        label: "Lekha.ai · Assisted Kiosk Mode",
        badge: "HIGH CONTRAST · JANAI CAFÉ",
        title: "JanAI Café Operator Mode",
        desc: "Zero-smartphone shopkeepers get bills digitized at a nearby centre while spoken Kannada/Hindi voice guides their 4-digit PIN authorization.",
      },
    ],
    notes:
      "Directly addresses real-world adoption across India: digital shopkeepers, overloaded CA firms, and voice-first informal micro-entrepreneurs.",
  },

  s7_dev_architecture: {
    kicker: "FOR DEVELOPERS & AUDITORS · RELIABLE BY DESIGN",
    title: "Dual-pass OCR, deterministic math & domain-split escalation",
    pillars: [
      ["01 · 10 Specialist Agents + Zod Contracts", "Router, Reader, Verifier, Line Cleanup, Credit Guard, Truck Shield, Return Explainer, Compliance Law RAG, Notice Triage & Inbox Triage with resilient multi-provider fallback."],
      ["02 · Dual-Pass Vision Cross-Check", "Independent Reader & Verifier passes check GSTIN checksums & invoice totals; disagreements or faded digits ask the owner via confirmation card or manual edit — zero guessing."],
      ["03 · 48 Sourced Rules & Domain-Split Routing", "Hybrid vector + sanitized full-text search enforces strict rule citations. Tax grey areas go to your CA; FSSAI/labour licensing answers or links straight to FoSCoS / statutory portals."],
      ["04 · Deterministic Tax Engine & Audit Log", "Every rupee, Table 3.1a/4A/4D split, due date & transactional outbox retry runs in typed backend code backed by append-only database audit triggers."],
    ],
    rightShot: "owner_return",
    rightLabel: "Lekha.ai · PIN-Verified Return Summary",
    chatProofTitle: "Live Proof · Smart Domain Escalation (No 'Ask Your CA' Buck-Passing)",
    chatBefore: "Before: 'I'm not sure. I've sent your FSSAI Form D1 question to your GST accountant.'",
    chatAfter: "After: Cites Form D1 (31 May due date · ₹100/day late fee) or links directly to foscos.fssai.gov.in — saving CA bandwidth for genuine tax judgements.",
    notes:
      "For developer judges: show clean agent boundaries, deterministic financial computation, dual-pass vision verification, and domain routing.",
  },

  s8_competition: {
    kicker: "COMPETITIVE ADVANTAGE",
    title: "Why Tally, Vyapar, ClearTax & generic bots fall short",
    headers: ["Capability", "Lekha.ai", "Tally / Vyapar", "ClearTax", "Generic AI Bot"],
    rows: [
      ["Voice & photo intake (EN / HI / KN)", "✓ Native on chat & web", "✗ Desktop manual typing", "~ Portal upload", "~ Unstructured"],
      ["Dual-pass OCR + inline owner bill override", "✓ Never guesses digits", "✗ None", "✗ Minimal", "✗ Hallucinates"],
      ["8+ laws (TDS, PF/ESI, FSSAI) + mail inbox", "✓ Unified schedule", "✗ Accounting focus", "~ Enterprise tier", "✗ No state"],
      ["100% deterministic tax & credit math", "✓ Zero LLM arithmetic", "✓ Rule engine", "✓ Rule engine", "✗ Fails math"],
      ["Unfiled vendor ITC + 180d truck block", "✓ Live mid-month alert", "✗ Post-facto only", "~ CA post-audit", "✗ None"],
      ["Domain routing (CA tax vs. FoSCoS portal)", "✓ Smart split router", "✗ None", "✗ None", "✗ Generic punts"],
      ["Multi-client CA console + assisted kiosk PIN", "✓ Built-in end-to-end", "~ Desktop licence", "✓ High seat cost", "✗ None"],
    ],
    bottomTakeaway:
      "Bottom Line: Billing tools record history after mistakes happen. Lekha catches frozen tax credit, highway penalties & missed statutory deadlines BEFORE money leaves the shop.",
    notes:
      "Clear visual differentiation against incumbents CAs use daily.",
  },

  s9_business: {
    kicker: "MARKET, PRICING & UNIT ECONOMICS",
    title: "6.3 Cr MSMEs · ₹399/mo (~86% GM) · Zero-CAC CA flywheel",
    funnel: [
      ["TAM", "6.3 Crore Indian MSMEs", "Shops, workshops, food businesses & fleet operators facing multi-regime filings."],
      ["SAM", "~1.4 Cr Formalizing MSMEs", "Active GST-registered & statutory-licensed firms on mobile messaging."],
      ["SOM (Yr 1)", "1,000 CAs → 25,000 Shops", "Avg. 25 MSMEs onboarded per partner CA (~₹11.9 Cr ARR trajectory)."],
    ],
    tiers: [
      ["Starter Owner", "₹0 Free", "Full statutory calendar, mail alerts, Q&A & 15 bills/mo."],
      ["Owner Plus", "₹399 / mo", "Unlimited dual-pass OCR, Sarvam voice, 2B chase, Tally XML & truck guard (~₹299 yearly)."],
      ["CA Partner", "₹99–149 / client", "Multi-client Navy console, Notice Desk, Scrutiny ZIP + ₹200 activation & 20% 12-mo share."],
    ],
    chart: {
      title: "Unit Economics / Paid Shop / Mo (₹)",
      cats: ["Price", "AI & Voice", "Cloud Infra", "Gross Margin"],
      vals: [399, 38, 16, 345],
    },
    honestyNote:
      "Transparent Scope: Dual-pass OCR, 8+ legal calendars, mail inbox, GSTR-2B reconciliation, Tally XML & PIN audit trail run live today. Government GST portal filing/e-way ARN & WhatsApp Cloud are simulated behind swappable adapters.",
    notes:
      "Combines clear SaaS unit economics with authentic hackathon transparency on live vs. sandboxed integrations.",
  },

  s10_proof: {
    kicker: "VERIFIED BENCHMARKS & ENGINEERING QA",
    title: "6/6 gauntlet traps, 30/30 rules, 100% bill sample & 9/9 E2E",
    leftShot: "ca_evals",
    leftLabel: "Lekha.ai · Automated Evaluation & Benchmark Ledger",
    chart: {
      title: "Monthly MSME Hours Buried in Paperwork",
      cats: ["Manual Spreadsheets", "With Lekha.ai"],
      vals: [18.0, 1.5],
    },
    metrics: [
      ["6 / 6 Traps Caught", "Poisoned bill gauntlet (s.17(5) food block, unfiled vendor ₹54k, faded bill, 190d challan)."],
      ["30 / 30 Live Rules", "100% cited GST & FSSAI answers with zero hallucinated statute references."],
      ["100% · 12.0s p95", "Sampled 10-bill live AI vision evaluation (< 15s SLA) + 50/50 bill-key validation pass."],
      ["113 + 9 Tests Green", "113 unit/i18n parity tests + 9 Playwright EN/HI/KN desktop/mobile browser tests passed."],
    ],
    notes:
      "Backed strictly by executed local verification runs — every metric comes straight from the automated suite.",
  },

  s11_close: {
    kicker: "LIVE INTERACTIVE EVALUATION",
    title: "Test Lekha.ai on your own phone right now",
    leftShot: "try_chat",
    leftLabel: "Lekha.ai · Live Multi-Language Web & Telegram Desk",
    judgePrompts: [
      "Upload any cafe or petrol receipt photo — verify zero s.17(5) leak & dual-pass accuracy.",
      "Ask 'When is FSSAI Form D1 due?' in English, Hindi, or Kannada — verify cited rule & FoSCoS link.",
      "Switch cleanly between Shop Owner (PIN 1234), Accountant Workbench & JanAI Kiosk (PIN 2468).",
      "Inspect Tally XML export, Scrutiny ZIP pack & persisted benchmark runs.",
    ],
    qrCardTitle: "Judge Live Access",
    qrFooter: "Scan to open live interactive desk · No login required",
    notes:
      "Invite judges to scan the live URL and test tough edge cases right from their seats.",
  },
};

const FORBIDDEN_PATTERN =
  /(\/app\b|\/ca\b|\/janai\b|\/try\b|\/story\b|\/live\b|\/api\/|\/mock-portal|\/demo\?|src\/|scripts\/|tests\/|\.tsx?\b|\.sql\b|\.mjs\b)/i;

export function assertCleanContent() {
  const stack = [{ path: "SLIDE_CONTENT", val: SLIDE_CONTENT }];
  while (stack.length) {
    const { path: p, val } = stack.pop();
    if (typeof val === "string") {
      if (p.endsWith("qrUrl") || p.endsWith("urlDisplay")) continue;
      const m = val.match(FORBIDDEN_PATTERN);
      if (m) {
        throw new Error(`Forbidden route/file-path token "${m[0]}" found at ${p}: "${val}"`);
      }
    } else if (Array.isArray(val)) {
      val.forEach((v, i) => stack.push({ path: `${p}[${i}]`, val: v }));
    } else if (val && typeof val === "object") {
      Object.entries(val).forEach(([k, v]) => stack.push({ path: `${p}.${k}`, val: v }));
    }
  }
}
