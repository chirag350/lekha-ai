/**
 * Deck 4: Swiss Editorial Minimal Deck (9 Slides — Poster Championship Edition)
 * Visual System: Single grotesque family (Noto Sans), #FFFFFF + Obsidian #111317 + Vermilion #E83D22.
 * Layout: Full-width poster cover, giant statistical callout, asymmetric 2/3+1/3 grid,
 * oversized ₹54k vs ₹1.8L split, uncluttered museum-grade alignment.
 */
import {
  pptxgen, addCard, addWordmark, addFramedShot,
  addQrAccessCard, addMarginWaterfall, saveDeckFile, URL_DISPLAY,
} from "./deck-helpers.mjs";

const S = {
  white: "FFFFFF",
  obsidian: "111317",
  softGray: "F5F6F8",
  vermilion: "E83D22",
  vermilionSoft: "FDEAE6",
  green: "0E7A4B",
  greenSoft: "E3F5EC",
  ink: "111317",
  ink2: "3F444E",
  muted: "5A616E",
  mutedDark: "D1D5DB",
  line: "E5E7EB",
  lineDark: "2D3340",
  font: "Noto Sans",
};

function addSwissChrome(slide, { section, title, dark = false, slideNum, total = 9 }) {
  slide.background = { color: dark ? S.obsidian : S.white };
  slide.addShape("rect", { x: 0.58, y: 0.25, w: 0.55, h: 0.06, fill: { color: S.vermilion }, line: { type: "none" } });
  slide.addText(section, { x: 0.58, y: 0.36, w: 9.8, h: 0.24, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 10.5, bold: true, charSpacing: 1.2, color: S.vermilion });
  slide.addText(title, { x: 0.58, y: 0.62, w: 12.17, h: 0.5, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 21, bold: true, color: dark ? S.white : S.ink });

  slide.addShape("line", { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: dark ? S.lineDark : S.line, width: 0.6 } });
  slide.addText(`Lekha AI · ${URL_DISPLAY} · PS 3.1`, { x: 0.58, y: 7.09, w: 9.0, h: 0.26, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 10, color: dark ? S.mutedDark : S.muted });
  slide.addText(`0${slideNum} / 0${total}`, { x: 11.6, y: 7.09, w: 1.15, h: 0.26, isTextBox: true, margin: 0, align: "right", fontFace: S.font, fontSize: 10, bold: true, color: S.vermilion });
}

export async function buildDeck4Swiss() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha AI";
  pres.title = "Lekha AI — Swiss Minimal Editorial Pitch";

  // S1 — TRUE SWISS FULL-WIDTH TYPOGRAPHIC POSTER COVER (Distinct layout!)
  {
    const s = pres.addSlide();
    s.background = { color: S.obsidian };
    s.addNotes("Museum-poster Swiss cover: full-bleed top statement + crisp bottom showcase.");
    await addWordmark(s, { x: 0.58, y: 0.42, logoSize: 0.46, onDark: true, fontFace: S.font, fontSize: 20, textColor: S.white });
    s.addText("TECH4BHARAT PS 3.1 · TEAM WRAPCHIKTECH", { x: 8.0, y: 0.46, w: 4.75, h: 0.36, isTextBox: true, margin: 0, align: "right", valign: "middle", fontFace: S.font, fontSize: 10.5, bold: true, color: S.mutedDark });

    s.addText(
      [
        { text: "Zero Missed Deadlines. ", options: { color: S.white } },
        { text: "Zero AI Guesses.", options: { color: S.vermilion } },
      ],
      { x: 0.58, y: 1.16, w: 12.17, h: 0.9, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 38, bold: true }
    );
    s.addShape("rect", { x: 0.58, y: 2.18, w: 12.17, h: 0.04, fill: { color: S.vermilion }, line: { type: "none" } });

    // Lower 38% / 62% Asymmetric Poster Grid
    s.addText(
      "AI compliance clerk for 6.3 Cr Indian MSMEs across GST, IT, TDS Form 138/140, PF/ESI & FSSAI — in EN / HI / KN voice with manual edits & 4-digit PIN control.",
      { x: 0.58, y: 2.52, w: 4.65, h: 1.48, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 13.5, color: S.mutedDark }
    );
    s.addShape("line", { x: 0.58, y: 4.24, w: 4.65, h: 0, line: { color: S.lineDark, width: 0.8 } });
    s.addText("Free Plan ₹0 / mo (10 bills)\nLekha Pro ₹400 / mo (Unlimited)\nYearly ₹350 / mo (₹4,200 / yr)", {
      x: 0.58, y: 4.46, w: 4.65, h: 1.25, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 14.5, bold: true, color: S.white,
    });
    s.addText(URL_DISPLAY, { x: 0.58, y: 5.95, w: 4.65, h: 0.42, isTextBox: true, margin: 0, fontFace: "DejaVu Sans Mono", fontSize: 16, bold: true, color: S.vermilion });

    addFramedShot(s, {
      x: 5.55, y: 2.46, w: 7.2,
      shotName: "owner_home",
      label: "Lekha AI · Shop Owner Action Desk",
      dark: true, frameFill: "1A1E26", barFill: "0E1117", border: S.lineDark, labelColor: S.white, radius: 0.02, fontFace: S.font,
    });
  }

  // S2 — OVERSIZED STATISTICAL MONOLITH
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "01 · THE COST OF BLINDNESS", title: "What GST leaks & zero-income statutory fines cost an MSME", slideNum: 2 });
    s.addNotes("Giant stark number on left + 4 clean numbered rows right, featuring the Dec ₹20k FSSAI trap.");

    s.addText("₹2,54,000+", { x: 0.58, y: 1.7, w: 5.4, h: 1.1, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 48, bold: true, color: S.vermilion });
    s.addText("Combined GST exposure & zero-income FSSAI fine at a real MSME workshop.", { x: 0.58, y: 2.9, w: 5.1, h: 0.85, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 14.5, color: S.ink2 });
    s.addShape("line", { x: 0.58, y: 3.98, w: 5.1, h: 0, line: { color: S.line, width: 1 } });
    s.addText("18.0 hrs → 1.5 hrs / mo", { x: 0.58, y: 4.24, w: 5.1, h: 0.5, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 22, bold: true, color: S.ink });
    s.addText("92% paperwork reduction via daily voice/mail intake + nil-return calendar.", { x: 0.58, y: 4.82, w: 5.1, h: 0.78, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 12.2, color: S.ink2 });

    [
      ["01", "Zero-Income FSSAI Fine (₹20,000)", "MSME owner assumed ₹0 income/expenses meant no filing; missed May 31 D-1 (₹100/d) till Dec."],
      ["02", "Supplier Defaults (₹54,000)", "Vendor skips GSTR-1 → buyer cash credit frozen u/s 16(2)(aa) & Rule 36(4)."],
      ["03", "Highway Detention (₹1,80,000)", "Missed 8h Part-B extension (Rule 138(10)) invites 200% s.129 fine; >180d docs block EWBs."],
      ["04", "Non-GST Laws & Buried Mail", "TDS Form 138/140 (₹200/d), PF/ESI, s.43B(h) & blurry s.17(5) bills trigger late notices."],
    ].forEach(([num, h, d], i) => {
      const py = 1.38 + i * 1.38;
      s.addText(num, { x: 6.18, y: py + 0.04, w: 0.65, h: 0.46, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 22, bold: true, color: S.vermilion });
      s.addText(h, { x: 6.95, y: py, w: 5.8, h: 0.34, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 14, bold: true, color: S.ink });
      s.addText(d, { x: 6.95, y: py + 0.38, w: 5.8, h: 0.68, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.8, color: S.ink2 });
      if (i < 3) s.addShape("line", { x: 6.18, y: py + 1.22, w: 6.57, h: 0, line: { color: S.line, width: 0.6 } });
    });
  }

  // S3 — THREE BEATS WITH BOLD 28PT METRIC KEYWORDS
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "02 · ARCHITECTURE IN THREE BEATS", title: "Multimodal input → deterministic logic → PIN control", slideNum: 3 });
    s.addNotes("Fill vertical column cleanly with 28pt anchor word + clean 13pt explanation + bottom invariant.");

    const cols = [
      ["01 · INGESTION", "3 Languages", "Meet Owners Daily", "Drop crumpled photos on Telegram/WhatsApp, speak Saaras v4 voice (EN/HI/KN), or forward official tax & FSSAI mails.", "No manual typing", S.softGray, S.ink],
      ["02 · INTELLIGENCE", "48+ Rules", "7 Agents + Code Math", "7 Lyzr agents extract bills & search dated laws; deterministic TypeScript computes GST/IMS/e-way/returns with zero LLM math.", "Zero LLM arithmetic", S.obsidian, S.white],
      ["03 · CONTROL", "4-Digit PIN", "Owners Decide First", "Ambiguous IDs null cleanly; owners edit any field inline on web, add custom shop tasks & approve returns & sends with PIN 2468.", "Zero auto-filing", S.vermilionSoft, S.ink],
    ];
    cols.forEach(([k, big, h, d, foot, bg, fg], i) => {
      const cx = 0.58 + i * 4.14;
      addCard(s, { x: cx, y: 1.38, w: 3.89, h: 5.3, fill: bg, border: bg === S.obsidian ? null : S.line, radius: 0.02 });
      s.addText(k, { x: cx + 0.28, y: 1.62, w: 3.33, h: 0.28, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 10.5, bold: true, color: S.vermilion });
      s.addText(big, { x: cx + 0.28, y: 2.02, w: 3.33, h: 0.58, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 28, bold: true, color: fg });
      s.addText(h, { x: cx + 0.28, y: 2.68, w: 3.33, h: 0.36, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 15, bold: true, color: S.vermilion });
      s.addText(d, { x: cx + 0.28, y: 3.16, w: 3.33, h: 2.25, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 12.6, color: bg === S.obsidian ? S.mutedDark : S.ink2 });
      s.addShape("line", { x: cx + 0.28, y: 5.64, w: 3.33, h: 0, line: { color: bg === S.obsidian ? S.lineDark : S.line, width: 0.75 } });
      s.addText(foot, { x: cx + 0.28, y: 5.82, w: 3.33, h: 0.48, isTextBox: true, margin: 0, valign: "middle", fontFace: S.font, fontSize: 13.5, bold: true, color: S.vermilion });
    });
  }

  // S4 — ASYMMETRIC SWISS 2/3 COMPLIANCE + 1/3 OBSIDIAN MAIL BLOCK (Breaks twin UIs!)
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "03 · BEYOND GST", title: "All 33 statutory obligations + zero-trust mail automation", slideNum: 4 });
    s.addNotes("Swiss asymmetric gallery layout: 2/3 large compliance schedule, 1/3 stark obsidian manifesto block.");

    addFramedShot(s, {
      x: 0.58, y: 1.28, w: 7.75,
      shotName: "crop_compliance",
      label: "Unified Statutory Radar · TDS, GST, PF/ESI, FSSAI & KSPCB",
      caption: "6 onboarding questions track 33 statutory items (even ₹0 nil returns) + custom tasks",
      radius: 0.02, border: S.line, fontFace: S.font,
    });

    addCard(s, { x: 8.6, y: 1.28, w: 4.15, h: 5.5, fill: S.obsidian, border: null, radius: 0.02 });
    s.addText("ZERO-TRUST MAIL TRIAGE", { x: 8.88, y: 1.56, w: 3.6, h: 0.28, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 10.5, bold: true, color: S.vermilion });
    [
      ["01", "Proof Mail Closes Tasks", "EPFO & tax challan emails automatically mark matching tasks Done."],
      ["02", "OTPs Wiped Pre-AI", "Login OTPs & promos are deleted on triage before AI inference."],
      ["03", "Injection Firewall", "Strict Zod schemas & statute allowlists neutralize malicious mail."],
    ].forEach(([n, h, d], i) => {
      const my = 2.06 + i * 1.52;
      s.addText(n, { x: 8.88, y: my, w: 0.55, h: 0.36, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 16, bold: true, color: S.vermilion });
      s.addText(h, { x: 9.48, y: my, w: 3.0, h: 0.34, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 13.2, bold: true, color: S.white });
      s.addText(d, { x: 9.48, y: my + 0.38, w: 3.0, h: 0.9, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.2, color: S.mutedDark });
    });
  }

  // S5 — OVERSIZED RUPEE SPLIT CALLOUT + TIGHT CROPPED CARDS (Zero boring browser twins!)
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "04 · RUPEE PROTECTION", title: "₹54,000 ITC preserved + ₹1,80,000 road penalty blocked", slideNum: 5 });
    s.addNotes("Start with giant numbers top row, zoomed evidence cards bottom row.");

    // Left Half: ₹54,000
    s.addText("₹54,000", { x: 0.58, y: 1.24, w: 5.85, h: 0.72, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 38, bold: true, color: S.green });
    s.addText("Held out of Table 4A u/s 16(2)(aa) & Rule 36(4) + 1-tap vendor chase & DRC-01C variance proof.", { x: 0.58, y: 1.98, w: 5.85, h: 0.54, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.6, color: S.ink2 });
    addFramedShot(s, { x: 0.58, y: 2.66, w: 5.95, shotName: "crop_credit", label: "Credit Guard · Hosur Castings Vendor Hold", radius: 0.02, border: S.green, fontFace: S.font });

    // Right Half: ₹1,80,000
    s.addText("₹1,80,000", { x: 6.8, y: 1.24, w: 5.95, h: 0.72, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 38, bold: true, color: S.vermilion });
    s.addText("Stopped on 8h Part-B countdown (Rule 138(10)); >180d base docs blocked from EWB creation.", { x: 6.8, y: 1.98, w: 5.95, h: 0.54, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.6, color: S.ink2 });
    addFramedShot(s, { x: 6.8, y: 2.66, w: 5.95, shotName: "crop_trucks", label: "Truck Shield · >180d Block & 8h Alert", radius: 0.02, border: S.vermilion, fontFace: S.font });
  }

  // S6 — THREE UNMISTAKABLE INTERFACES
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "05 · ROLE SEPARATION", title: "Three tailored workspaces. Zero operator confusion.", slideNum: 6 });
    s.addNotes("Crisp 3-column Swiss layout with bottom vermilion invariant lines.");

    [
      ["crop_bills", "Owner · Flagged Bills", "Shop Owner", "Action radar + inline manual bill override & PIN 2468 approval.", "Demo PIN 2468"],
      ["owner_compliance", "Canteen · FSSAI Demo", "Food & Mess", "Prevents ₹20k FSSAI Form D-1/FoSCoS fine, 12-staff ESI & 43B(h) dues.", "FSSAI + 1-Click CA Pack"],
      ["janai_kiosk", "JanAI · Voice Kiosk", "JanAI Café", "Assisted community mode with Saaras/Bulbul audio & lockout guard.", "5-Try / 15-Min Lockout"],
    ].forEach(([shot, lbl, t, d, tag], i) => {
      const rx = 0.58 + i * 4.14;
      addCard(s, { x: rx, y: 1.28, w: 3.89, h: 5.45, fill: S.softGray, border: S.line, radius: 0.02 });
      addFramedShot(s, { x: rx + 0.14, y: 1.44, w: 3.61, shotName: shot, label: lbl, radius: 0.02, border: S.line, fontFace: S.font });
      s.addShape("rect", { x: rx + 0.18, y: 4.22, w: 0.72, h: 0.06, fill: { color: S.vermilion }, line: { type: "none" } });
      s.addText(t, { x: rx + 0.18, y: 4.42, w: 3.53, h: 0.36, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 16, bold: true, color: S.ink });
      s.addText(d, { x: rx + 0.18, y: 4.86, w: 3.53, h: 1.05, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.8, color: S.ink2 });
      s.addText(tag, { x: rx + 0.18, y: 6.12, w: 3.53, h: 0.38, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 11, bold: true, color: S.vermilion });
    });
  }

  // S7 — DOMAIN ROUTING + COMPETITIVE TABLE
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "06 · TRUST & MOAT", title: "Smart domain routing + crisp competitive advantage", slideNum: 7 });
    s.addNotes("Compare FSSAI portal routing vs CA escalation alongside incumbent matrix.");

    addCard(s, { x: 0.58, y: 1.28, w: 4.6, h: 5.48, fill: S.softGray, border: S.line, radius: 0.02 });
    s.addText("Domain-Split Escalation", { x: 0.84, y: 1.5, w: 4.1, h: 0.38, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 15.5, bold: true, color: S.ink });
    s.addText(
      [
        "Tax grey areas → Client's linked CA console.",
        "FSSAI Form D1 (31 May, ₹100/d) & Schedule 4 → Cited rule or foscos.fssai.gov.in direct link.",
        "OCR key mismatch → Nulls ID/date/total (`needs_info`) + opens manual web edits.",
      ].map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 2, paraSpaceAfter: 12 } })),
      { x: 0.84, y: 2.04, w: 4.1, h: 3.15, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.8, color: S.ink2 }
    );
    addCard(s, { x: 0.84, y: 5.5, w: 4.08, h: 1.02, fill: S.obsidian, border: null, radius: 0.02 });
    s.addText("Zero CA bandwidth wasted on non-tax food or labour tickets.", { x: 1.02, y: 5.62, w: 3.72, h: 0.78, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: S.font, fontSize: 11.4, bold: true, color: S.white });

    const tbl = [
      ["Criterion", "Lekha AI", "Tally", "ClearTax", "AI Bot"].map((h, ci) => ({
        text: h, options: { fill: { color: ci === 1 ? S.vermilion : S.obsidian }, color: "FFFFFF", bold: true, fontFace: S.font, fontSize: 11, align: ci === 0 ? "left" : "center", valign: "middle" },
      })),
      ...([
        ["Voice/Photo EN/HI/KN", "✓ Native", "✗ Manual", "~ CSV", "~ Noisy"],
        ["Dual-Pass OCR + Edit", "✓ Verified", "✗ None", "✗ None", "✗ Guesses"],
        ["8+ Laws + Hardened Mail", "✓ Unified", "✗ Accts", "~ Ent.", "✗ None"],
        ["Integer-Paise Math", "✓ Code", "✓ Yes", "✓ Yes", "✗ Fails"],
        ["2B Hold + 180d/8h Guard", "✓ Early", "✗ Late", "~ CA", "✗ None"],
        ["FoSCoS vs CA Split", "✓ Smart", "✗ None", "✗ None", "✗ Punts"],
      ].map((r, ri) => r.map((c, ci) => ({
        text: c, options: { fill: { color: ci === 1 ? S.greenSoft : ri % 2 === 0 ? "FFFFFF" : S.softGray }, color: ci === 1 ? S.green : c.startsWith("✗") ? S.vermilion : S.ink2, bold: ci <= 1, fontFace: S.font, fontSize: 10.8, align: ci === 0 ? "left" : "center", valign: "middle" },
      })))),
    ];
    s.addTable(tbl, {
      x: 5.42, y: 1.28, w: 7.33,
      colW: [2.55, 1.35, 1.15, 1.14, 1.14],
      rowH: [0.54, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72],
      border: { type: "solid", color: S.line, pt: 0.6 },
    });
  }

  // S8 — MARGIN WATERFALL + VERIFIED SCORECARD
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "07 · UNIT ECONOMICS & BENCHMARKS", title: "Direct MSME Pricing (Free ₹0 / Pro ₹400 Unlimited) + 8/8 Evals", slideNum: 8 });
    s.addNotes("Native margin waterfall + 4 oversized proof cards + transparent scope.");

    addMarginWaterfall(s, {
      x: 0.58, y: 1.28, w: 5.2, h: 3.72,
      cAi: S.vermilion, cInfra: S.muted, cMargin: S.green,
      fontFace: S.font, titleColor: S.ink, textColor: S.ink2, mutedColor: S.muted,
      bgCard: S.white, borderColor: S.line,
    });

    [
      ["6 / 6", "Poisoned bill gauntlet traps caught", S.green],
      ["30 / 30", "GST Q&A (+ 16/16 Non-GST Hit@4)", S.obsidian],
      ["100% · 12s", "10-bill sample + 50/50 keys", S.vermilion],
      ["113 + 9", "Unit & EN/HI/KN browser E2E green", S.ink2],
    ].forEach(([v, l, c], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const kx = 6.02 + col * 3.4, ky = 1.28 + row * 1.9;
      addCard(s, { x: kx, y: ky, w: 3.26, h: 1.78, fill: S.softGray, border: S.line, radius: 0.02 });
      s.addText(v, { x: kx + 0.22, y: ky + 0.22, w: 2.82, h: 0.56, isTextBox: true, margin: 0, fontFace: S.font, fontSize: 27, bold: true, color: c });
      s.addText(l, { x: kx + 0.22, y: ky + 0.88, w: 2.82, h: 0.68, isTextBox: true, margin: 0, wrap: true, fontFace: S.font, fontSize: 11.4, color: S.ink2 });
    });

    addCard(s, { x: 0.58, y: 5.2, w: 12.17, h: 1.56, fill: S.obsidian, border: null, radius: 0.02 });
    s.addText("Free ₹0/mo (10 bills/mo) · Lekha Pro ₹400/mo (₹350/mo yearly) strictly unlimited bills + 1-click CA Pack. Transparent Scope: OCR, 8+ calendars, mail inbox, GSTR-2B matching, Tally XLSX & PIN audit log run live; GST ARN/e-way & WhatsApp Cloud are labelled adapters.", {
      x: 0.88, y: 5.38, w: 11.55, h: 1.2, isTextBox: true, margin: 0, valign: "middle", wrap: true, fontFace: S.font, fontSize: 11.8, color: S.white,
    });
  }

  // S9 — LIVE VERIFICATION FINALE (Uses cropped stream — ZERO duplicate QR code!)
  {
    const s = pres.addSlide();
    addSwissChrome(s, { section: "08 · LIVE VERIFICATION", title: "Challenge Lekha AI live at lekhaai.xyz", dark: true, slideNum: 9 });
    s.addNotes("Clean dark gallery finale: live cropped telemetry stream left + single flush Swiss QR card right.");

    addFramedShot(s, {
      x: 0.58, y: 1.28, w: 5.8,
      shotName: "crop_live_stream",
      label: "Live Projector Latency Telemetry",
      caption: "Owner Demo PIN 2468 · JanAI Kiosk PIN 2468 · Zero login",
      dark: true, frameFill: "1A1E26", barFill: "0E1117", border: S.lineDark, labelColor: S.white, radius: 0.02, fontFace: S.font,
    });

    await addQrAccessCard(s, {
      x: 8.1, y: 1.28, w: 4.65, h: 5.5,
      bannerFill: S.vermilion, bannerTextColor: S.white,
      title: "SCAN TO TEST LIVE",
      sublines: "Ask 'When is FSSAI Form D1 due?'\nDrop a receipt or switch EN / HI / KN\nTeam wrapchiktech · PS 3.1",
      accentColor: S.obsidian,
      fontFace: S.font, headFont: S.font,
    });

    addCard(s, { x: 6.58, y: 1.28, w: 1.32, h: 5.5, fill: "1A1E26", border: S.lineDark, radius: 0.02 });
    s.addText("TRY NOW\n\n01\nReceipt\nPhoto\n\n02\nFSSAI D1\nRule Q\n\n03\nInline\nBill Edit\n\n04\nPIN 2468\nApprove", {
      x: 6.64, y: 1.48, w: 1.2, h: 5.1, isTextBox: true, margin: 0, align: "center", fontFace: S.font, fontSize: 10.8, bold: true, color: S.mutedDark,
    });
  }

  return saveDeckFile(pres, "04_Swiss_Editorial_Minimal_Deck.pptx", {
    name: "Lekha AI Swiss Editorial",
    headFontFace: S.font,
    bodyFontFace: S.font,
    colors: { dk1: S.ink, lt1: S.white, dk2: S.ink2, lt2: S.softGray, accent1: S.vermilion, accent2: S.green, accent3: S.obsidian, accent4: S.ink2, accent5: S.muted, accent6: S.softGray, hlink: S.vermilion, folHlink: S.muted },
  });
}
