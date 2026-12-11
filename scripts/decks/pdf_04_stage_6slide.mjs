/**
 * Choice 4 (Concise 6-Slide Complete Stage Pitch):
 * Tight auditorium-ready 3-minute deck containing the FULL Problem + Solution +
 * Peenya 6/6 Proof + 7-Agent Architecture + Verified Evals + Economics + Live QR.
 */
import {
  PDF, FONT,
  createPdfPresentation, addPdfChrome, addPdfTitle, addCoverSlide,
  addIconCard, addStyledTable, addShotFrame, addCalloutStrip, addQrCard, finalizePdfDeck,
} from "./pdf-style.mjs";
import { loadVerifiedEvalRows, VIJAYA_TRAPS_6 } from "./deck-facts.mjs";

export async function build() {
  const TOTAL = 6;
  const ev = loadVerifiedEvalRows();
  const pres = createPdfPresentation({
    title: "Lekha.ai — 3-Minute Stage Finale Pitch",
    subject: "Tech4Bharat GAVS Hackathon · Complete 6-Slide Auditorium Choice",
  });

  // SLIDE 1 — Big Stage Hero Cover
  await addCoverSlide(pres, {
    kicker: "3-MINUTE STAGE FINALE · TECH4BHARAT GAVS HACKATHON · PS 3.1",
    titleParts: [
      "Zero-Jargon Compliance\nfor ",
      { text: "India's 6.3 Cr MSMEs", red: true },
    ],
    subtitle: "Send a bill photo, forwarded mail or voice note in English, Hindi or Kannada. Seven Lyzr agents extract & explain; tested TypeScript checks every rupee before you approve with a 4-digit PIN.",
    highlights: [
      { stat: "6 / 6", label: "Peenya Gauntlet", desc: "₹1.80L truck, ₹54k ITC & ₹30.8k DRC-01C caught", tone: "rose" },
      { stat: ev.billsAcc, label: "Vision OCR", desc: "50 invoices · 0 guessed faded numbers", tone: "mint" },
      { stat: "₹400", label: "Pro / Month", desc: "₹0 free tier · ₹350/mo billed yearly", tone: "blue" },
    ],
    metaPills: ["7 Synced Lyzr Agents", "33 Legal Duties", "Team wrapchiktech"],
    shotName: "owner_home",
    shotCaption: "/app — Live Shopkeeper Home",
    footerText: "Choice 4 (Concise 6-Slide Stage Pitch) · Complete pitch tuned for crisp 3-minute delivery",
    totalSlides: TOTAL,
  });

  // SLIDE 2 — The Problem in Numbers + Clustered Chart
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Small businesses discover blocked credits and highway fines too late because compliance lives in silos.",
      slideNum: 2, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["The Crisis (PS 3.1): ", { text: "8–12% of Profit Lost to Preventable Rules", red: true }],
      "Four daily traps drain cash flow across small factories, retail counters and local eateries."
    );

    s.addShape("roundRect", {
      x: 0.55, y: 1.65, w: 5.35, h: 4.92, rectRadius: 0.08,
      fill: { color: "F8FAFC" }, line: { color: "CBD5E1", pt: 1.2 },
    });
    s.addText("MSME Compliance Cost & Time Reduction", {
      x: 0.72, y: 1.75, w: 5.0, h: 0.34,
      fontFace: FONT, fontSize: 11.8, bold: true, color: PDF.navy, margin: 0,
    });
    s.addChart(
      pres.ChartType.bar,
      [
        { name: "Manual Process", labels: ["Hours / Mo", "Cleanup Cost (₹k)", "Profit Drag (%)"], values: [18, 2.2, 10] },
        { name: "With Lekha Pro", labels: ["Hours / Mo", "Cleanup Cost (₹k)", "Profit Drag (%)"], values: [1.5, 0.4, 1.5] },
      ],
      {
        x: 0.72, y: 2.15, w: 5.0, h: 3.60,
        barDir: "col", barGrouping: "clustered",
        chartColors: [PDF.crimson, PDF.blue],
        showLegend: true, legendPos: "b", legendFontSize: 9.8,
        catAxisLabelFontSize: 9.5, valAxisLabelFontSize: 9,
        valGridLine: { color: "E2E8F0", pt: 0.6 },
        showValue: true, dataLabelFontSize: 9.5, dataLabelColor: PDF.navy,
      }
    );
    s.addText("~2,00,000 GST mismatch notices/yr · s.129 200% e-way penalties · 45d s.43B(h) traps.", {
      x: 0.72, y: 5.88, w: 5.0, h: 0.52,
      fontFace: FONT, fontSize: 9.0, color: PDF.muted, margin: 0,
    });

    await addIconCard(s, {
      x: 6.15, y: 1.65, w: 3.22, h: 2.36, tone: "rose", icon: "LuShieldAlert",
      title: "Unfiled Supplier ITC",
      body: "Paying tax to vendors who skip GSTR-1 freezes working capital under 2026 IMS rules.",
    });
    await addIconCard(s, {
      x: 9.55, y: 1.65, w: 3.23, h: 2.36, tone: "peach", icon: "LuTruck",
      title: "Roadside E-Way Fines",
      body: "One 190-day bill or missed 8-hour truck extension risks 200% CGST s.129 penalty.",
    });
    await addIconCard(s, {
      x: 6.15, y: 4.20, w: 3.22, h: 2.36, tone: "gold", icon: "LuCalendarClock",
      title: "33 Legal Cutoffs",
      body: "TDS (7th), ESI/PF (15th), MSME 43B(h) & ₹20,000 FSSAI Form D-1 live outside GST.",
    });
    await addIconCard(s, {
      x: 9.55, y: 4.20, w: 3.23, h: 2.36, tone: "lavender", icon: "LuGlobe",
      title: "Language & Device Gap",
      body: "Shopkeepers work in Hindi or Kannada — many without a smartphone at the counter.",
    });
  }

  // SLIDE 3 — The Solution: Workflow, Channels & Safety Architecture
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "7 Lyzr agents handle language & vision; TypeScript computes every tax rupee; PIN 2468 gates every action.",
      slideNum: 3, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["The Solution: ", { text: "Chat, Mail & Voice In · Verified Tax Math Out", blue: true }],
      "Four clean steps powered by 7 synced Lyzr agents, Sarvam voice, 49 vector RAG rules & deterministic TypeScript."
    );

    const steps = [
      { n: "1", t: "Send Anywhere", tone: "blue", b: ["Telegram bot, Web & JanAI kiosk", "Forward mail to hi@lekhaai.xyz", "Speak EN/HI/KN voice notes"] },
      { n: "2", t: "7 Lyzr Agents", tone: "mint", b: ["Reader + Verifier dual vision", "Auto-asks on faded invoice no.", "Notice Triage + Mail classifier"] },
      { n: "3", t: "Pure TS Core", tone: "gold", b: ["IMS, s.17(5), Rule 37 & 180d truck", "49 dated rules + 33 legal duties", "0 LLM arithmetic (ADR-0002)"] },
      { n: "4", t: "PIN & Export", tone: "rose", b: ["Owner confirms via PIN 2468", "Bilingual driver & owner alerts", "Tally XML, Excel & GSTR-1 JSON"] },
    ];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      await addIconCard(s, {
        x: 0.55 + i * 3.10, y: 1.60, w: 2.94, h: 2.26,
        tone: st.tone, stepNum: st.n, title: st.t, bullets: st.b,
      });
    }

    await addShotFrame(s, {
      x: 0.90, y: 4.02, w: 3.30,
      shotName: "owner_hindi",
      label: "/app (हिन्दी)",
      caption: "Native Hindi, Kannada & English UI",
      tone: "blue",
    });
    await addShotFrame(s, {
      x: 5.02, y: 4.02, w: 3.30,
      shotName: "driver_link",
      label: "/t/demo — Driver Link",
      caption: "Bilingual roadside Part-B entry",
      tone: "gold",
    });
    await addShotFrame(s, {
      x: 9.13, y: 4.02, w: 3.30,
      shotName: "janai_kiosk",
      label: "/janai — Assisted Kiosk",
      caption: "Consent + offline queue + PIN",
      tone: "mint",
    });
  }

  // SLIDE 4 — Verified Live Proof (Peenya 6/6 + Annapoorna + Evals)
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: `Measured results: ${ev.gauntletCaught} Peenya traps · ${ev.billsAcc} bill accuracy · ${ev.rulesRetrieval} vector RAG · 116 Unit + 9 E2E.`,
      slideNum: 4, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Verified Proof: ", { text: "6 / 6 Traps Caught + Automated Benchmarks", mint: true }],
      "Vijaya Precision Works (Peenya), Annapoorna Canteen (12 staff), & full eval suite verified before submission."
    );

    addStyledTable(s, {
      x: 0.55, y: 1.64, w: 7.45, colW: [2.05, 1.35, 4.05], rowH: 0.55, fontSize: 9.2,
      headers: ["Peenya Trap Caught", "Stake", "Deterministic Outcome"],
      rows: VIJAYA_TRAPS_6.map(([a, b, c]) => [a, { text: b, bold: true, color: PDF.crimson }, c]),
    });

    await addIconCard(s, {
      x: 8.20, y: 1.64, w: 4.58, h: 2.32, tone: "mint", icon: "LuCircleCheck", badge: "pnpm eval PASS",
      title: "Verified Accuracy",
      bullets: [
        `gauntlet: ${ev.gauntletCaught} · notices.math: ${ev.noticesMath}`,
        `bills.read (50 bills): ${ev.billsAcc} (${ev.billsP95} p95)`,
        `Faded bills caught: ${ev.billsFaded} (0 wrong guesses)`,
        `Vector RAG: ${ev.rulesRetrieval} GST · ${ev.complianceRetrieval} Laws`,
      ],
    });

    await addIconCard(s, {
      x: 8.20, y: 4.14, w: 4.58, h: 2.32, tone: "peach", icon: "LuMail", badge: "Annapoorna Demo",
      title: "33 Statutory Laws + Mail Inbox",
      bullets: [
        "12-staff Canteen tracks ESI (15th) & skips PF (20+)",
        "Catches Kaveri Dairy ₹88,200 MSME s.43B(h) deadline",
        "Spots ₹20,000 FSSAI Form D-1 risk; deletes OTP mail",
      ],
    });
  }

  // SLIDE 5 — Unit Economics & Honest Scope
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "₹0 free tier drives trust; ₹400/mo Pro costs less than a single avoided penalty; portal calls stay transparently badged.",
      slideNum: 5, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Business Model & Transparency: ", { text: "₹0 / ₹400 Pricing & Honest Boundaries", blue: true }],
      "Built for real MSME economics with crystal-clear separation between live modules and simulated GSTN portals."
    );

    await addIconCard(s, {
      x: 0.55, y: 1.66, w: 4.05, h: 2.55, tone: "slate", icon: "LuWallet", badge: "Free Forever",
      title: "Lekha Free", metric: "₹0 / month",
      body: "Up to 10 bills/month, full 33-law due-date calendar, reminders, and English/Hindi/Kannada Q&A.",
    });
    await addIconCard(s, {
      x: 4.80, y: 1.66, w: 4.10, h: 2.55, tone: "blue", icon: "LuShieldCheck", badge: "₹4,200 / yr",
      title: "Lekha Pro", metric: "₹400/mo (₹350/mo yearly)",
      body: "Unlimited bills, IMS checks, 180d & 8h truck alerts, Sarvam voice, hi@ inbox & Tally XML/Excel exports.",
    });
    await addIconCard(s, {
      x: 9.10, y: 1.66, w: 3.68, h: 2.55, tone: "mint", icon: "LuIndianRupee", badge: "9+ Mo Payback",
      title: "Immediate ROI", metric: "Save ₹12k+/yr Risk",
      body: "Stopping one ₹3,825 s.17(5) error or ₹20,000 FSSAI fine pays for months to years of Pro.",
    });

    addStyledTable(s, {
      x: 0.55, y: 4.44, w: 12.23, colW: [2.8, 4.7, 4.73], rowH: 0.52, fontSize: 9.4,
      headers: ["Scope Boundary", "100% Live Code Today", "Explicitly Badged Simulation / Staged"],
      rows: [
        ["AI, OCR, RAG & Inbox", "7 Lyzr agents, PDF vision, 49 vector rules, 33 laws, hi@ mail poller", "Zero LLM tax math; every formula audited in TypeScript"],
        ["Voice, Web, Bots & Packs", "Web App, Telegram, Sarvam EN/HI/KN, JanAI Café, Tally XML/XLSX/JSON", "WhatsApp Cloud API built behind WHATSAPP_ENABLED (Meta review)"],
        ["GST Portal & E-Way", "Real GSTR-2B file upload & reconciliation parsed locally", "SIMULATED MOCK GST PORTAL (/mock-portal) swaps to GSP keys"],
      ],
    });
  }

  // SLIDE 6 — Live Stage QR Finale
  {
    const s = pres.addSlide();
    await addPdfChrome(s, {
      footerText: "Thank you · Lekha.ai · Team wrapchiktech · Try every business live right now with PIN 2468.",
      slideNum: 6, totalSlides: TOTAL,
    });
    addPdfTitle(s,
      ["Try Lekha Live Right Now: ", { text: "Scan & Verify Every Claim", blue: true }],
      "Three demo businesses, live chat in 3 languages, test benchmarks, and simulated GSTN failures — ready in browser."
    );

    await addQrCard(s, {
      x: 0.55, y: 1.66, w: 3.15, h: 4.20,
      url: "https://lekhaai.xyz/demo?as=owner",
      title: "Owner Workspace",
      subtitle: "Vijaya Precision Works (Peenya)\n6/6 traps · IMS · Return\nlekhaai.xyz/demo?as=owner",
      pinLabel: "Demo PIN: 2468",
    });
    await addQrCard(s, {
      x: 3.92, y: 1.66, w: 3.15, h: 4.20,
      url: "https://lekhaai.xyz/try",
      title: "Web & Telegram Chat",
      subtitle: "Ask in EN/HI/KN or drop a bill\nIncludes @LekhaaiBot\nlekhaai.xyz/try",
      pinLabel: "Instant sample bills",
    });

    addStyledTable(s, {
      x: 7.30, y: 1.66, w: 5.48, colW: [2.15, 3.33], rowH: 0.62, fontSize: 9.6,
      headers: ["Judge Route", "What To Inspect"],
      rows: [
        [{ text: "/demo?as=canteen", bold: true, color: PDF.blue }, "Annapoorna Canteen: ESI, 43B(h) & ₹20k FSSAI Form D-1"],
        [{ text: "/demo?as=janai", bold: true, color: PDF.blue }, "JanAI Café assisted kiosk: spoken consent + PIN 2468 receipt"],
        [{ text: "/story", bold: true, color: PDF.blue }, "Audio-visual walkthrough of before/after MSME stress"],
        [{ text: "/evals & /judges", bold: true, color: PDF.blue }, "Live eval scores, 7 synced agents & honest architecture"],
        [{ text: "/mock-portal", bold: true, color: PDF.blue }, "Trigger slow/down GSTN & watch graceful queue recovery"],
      ],
    });

    await addCalloutStrip(s, {
      x: 0.55, y: 6.02, w: 12.23, h: 0.60, tone: "mint", icon: "LuQrCode",
      title: "Team wrapchiktech",
      text: "Next.js 16 · TypeScript · 7 Synced Lyzr Agents · Sarvam AI · Postgres pgvector · Playwright + Vitest Verified.",
    });
  }

  return await finalizePdfDeck(pres, "04_Lekha_Stage_Pitch_6Slide_Deck.pptx", "Lekha.ai Choice 4 — 6-Slide Stage");
}
