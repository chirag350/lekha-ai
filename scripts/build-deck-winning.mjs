/**
 * Builds Deck 2: The Hackathon-Winning Executive Storytelling Presentation (.pptx)
 * in Lekha.ai's "Highlighter on a Bill" visual identity, featuring Retina real UI
 * screenshots inside crisp browser frames, multi-role comparisons, native charts,
 * unit-economics breakdown, verifiable eval proof, and judge access QR.
 *
 * Outputs:
 *   - docs/Lekha.AI_Tech4Bharat_Deck_Winning.pptx
 *   - /home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck_Winning.pptx
 */
import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const pptxgen = require("/tmp/deck-tools/node_modules/pptxgenjs");
const { applyTheme } = require("/home/chirag/.gemini/config/skills/pptx/scripts/apply_theme.js");
const React = require("/tmp/deck-tools/node_modules/react");
const ReactDOMServer = require("/tmp/deck-tools/node_modules/react-dom/server");
const sharp = require("/tmp/deck-tools/node_modules/sharp");
const QRCode = require("/tmp/deck-tools/node_modules/qrcode");
const Lu = require("/tmp/deck-tools/node_modules/react-icons/lu");

const SHOT_DIR = "/tmp/deck-shots";

const THEME = {
  name: "Lekha Hackathon Winning",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "111512",
    lt1: "F7F6F2",
    dk2: "3D433F",
    lt2: "FFFFFF",
    accent1: "FFD84A",
    accent2: "0A7A46",
    accent3: "C4361D",
    accent4: "2350D8",
    accent5: "8F5600",
    accent6: "2B322D",
    hlink: "2350D8",
    folHlink: "4D5450",
  },
};

const PAL = {
  band: "111512",
  band2: "262D28",
  darkCard: "1B211D",
  navyCA: "0F1B2D",
  ground: "F7F6F2",
  ground2: "ECEAE3",
  white: "FFFFFF",
  ink: "111512",
  ink2: "3D433F",
  ink3: "636A65",
  mark: "FFD84A",
  markSoft: "FFF3C2",
  safe: "0A7A46",
  safeSoft: "DDF3E6",
  risk: "C4361D",
  riskSoft: "FBE5DF",
  amber: "8F5600",
  amberSoft: "FCEDC9",
  blue: "2350D8",
  blueSoft: "E5EBFC",
  line: "E2E0D8",
  lineDark: "3A423D",
  mutedLight: "D2D6CF",
};

const iconCache = new Map();
async function iconImg(name, colorHex, size = 256) {
  const key = `${name}:${colorHex}:${size}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const Icon = Lu[name];
  if (!Icon) throw new Error(`Missing react-icon: ${name}`);
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Icon, { color: `#${colorHex}`, size, strokeWidth: 2 })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  const data = "image/png;base64," + buf.toString("base64");
  iconCache.set(key, data);
  return data;
}

const shotCache = new Map();
function shotImg(name) {
  if (shotCache.has(name)) return shotCache.get(name);
  const p = path.join(SHOT_DIR, `${name}.png`);
  if (!existsSync(p)) throw new Error(`Missing deck screenshot: ${p}`);
  const data = "image/png;base64," + readFileSync(p).toString("base64");
  shotCache.set(name, data);
  return data;
}

async function qrImg(url, dark = "#111512", light = "#FFFFFF") {
  const buf = await QRCode.toBuffer(url, { width: 512, margin: 1, color: { dark, light } });
  return "image/png;base64," + buf.toString("base64");
}

function addCard(slide, { x, y, w, h, fill = PAL.white, border = PAL.line, borderW = 1, radius = 0.14 }) {
  slide.addShape("roundRect", {
    x, y, w, h,
    fill: { color: fill },
    line: border ? { color: border, width: borderW } : { type: "none" },
    rectRadius: radius,
  });
}

/** Framed browser screen mockup with 16:10 Retina UI screenshot (h strictly w * 0.625 inside). */
function addScreenMockup(slide, { x, y, w, shotName, urlLabel, caption = null, darkFrame = false }) {
  const chromeH = 0.28;
  const imgH = +(w * 0.625).toFixed(3); // Exact 1440x900 ratio -> zero distortion!
  const pad = 0.04;
  const capH = caption ? 0.34 : 0;
  const totalH = chromeH + imgH + pad + capH;

  addCard(slide, {
    x, y, w, h: totalH,
    fill: darkFrame ? PAL.darkCard : PAL.white,
    border: darkFrame ? PAL.lineDark : "D1CFC5",
    borderW: 1.2,
    radius: 0.12,
  });
  // Browser chrome strip
  addCard(slide, {
    x: x + 0.03, y: y + 0.03, w: w - 0.06, h: chromeH - 0.03,
    fill: darkFrame ? PAL.band2 : PAL.ground2,
    border: null,
    radius: 0.08,
  });
  // Traffic dots
  for (let i = 0; i < 3; i++) {
    const col = i === 0 ? "E15B44" : i === 1 ? "F2B705" : "1B9E5A";
    slide.addShape("ellipse", { x: x + 0.12 + i * 0.12, y: y + 0.11, w: 0.08, h: 0.08, fill: { color: col }, line: { type: "none" } });
  }
  slide.addText(urlLabel, {
    x: x + 0.54, y: y + 0.05, w: w - 0.68, h: chromeH - 0.06,
    isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontFace: "Courier New", fontSize: 8.5, bold: true, color: darkFrame ? PAL.mark : PAL.ink2,
  });
  // Screenshot
  slide.addImage({
    data: shotImg(shotName),
    x: x + 0.04, y: y + chromeH + 0.02, w: w - 0.08, h: imgH,
  });
  if (caption) {
    slide.addText(caption, {
      x: x + 0.12, y: y + chromeH + imgH + 0.04, w: w - 0.24, h: 0.28,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontSize: 9.8, bold: true, color: darkFrame ? PAL.white : PAL.ink,
    });
  }
  return totalH;
}

async function addIconBadge(slide, { x, y, size = 0.44, bg, iconName, iconColor }) {
  slide.addShape("ellipse", { x, y, w: size, h: size, fill: { color: bg }, line: { type: "none" } });
  const pad = size * 0.23;
  slide.addImage({
    data: await iconImg(iconName, iconColor),
    x: x + pad, y: y + pad, w: size - pad * 2, h: size - pad * 2,
  });
}

function addPill(slide, { x, y, w, h = 0.3, text, fill, color, bold = true, fontSize = 9.8, border = null }) {
  slide.addShape("roundRect", {
    x, y, w, h,
    fill: { color: fill },
    line: border ? { color: border, width: 1 } : { type: "none" },
    rectRadius: h / 2,
  });
  slide.addText(text, {
    x, y, w, h, isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontSize, bold, color,
  });
}

function addHeader(slide, { title, kicker, dark = false }) {
  if (kicker) {
    slide.addText(kicker, {
      x: 0.58, y: 0.32, w: 10, h: 0.24,
      isTextBox: true, margin: 0, fontSize: 10.5, bold: true, charSpacing: 1.2,
      color: dark ? PAL.mark : PAL.ink3,
    });
  }
  slide.addText(title, {
    x: 0.58, y: kicker ? 0.56 : 0.4, w: 12.17, h: 0.54,
    isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 24, bold: true,
    color: dark ? PAL.white : PAL.ink,
  });
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333" x 7.5"
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.subject = "Tech4Bharat GAVS Hackathon 2026 - PS 3.1";
  pres.title = "Lekha.ai — Winning Product Showcase";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

  const lightFooter = [
    { line: { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: PAL.line, width: 0.75 } } },
    {
      text: {
        text: "Lekha.ai · Tech4Bharat GAVS Hackathon 2026 · PS 3.1 · Team wrapchiktech",
        options: { x: 0.58, y: 7.1, w: 9.5, h: 0.25, fontSize: 9.2, color: PAL.ink3, margin: 0 },
      },
    },
  ];
  const darkFooter = [
    { line: { x: 0.58, y: 7.04, w: 12.17, h: 0, line: { color: PAL.lineDark, width: 0.75 } } },
    {
      text: {
        text: "Lekha.ai · Tech4Bharat GAVS Hackathon 2026 · PS 3.1 · Team wrapchiktech",
        options: { x: 0.58, y: 7.1, w: 9.5, h: 0.25, fontSize: 9.2, color: "9AA19B", margin: 0 },
      },
    },
  ];

  pres.defineSlideMaster({ title: "DARK_COVER", background: { color: PAL.band }, margin: [0.4, 0.58, 0.4, 0.58] });
  pres.defineSlideMaster({ title: "LIGHT_CONTENT", background: { color: PAL.ground }, objects: lightFooter, slideNumber: { x: 12.1, y: 7.08, w: 0.65, h: 0.28, fontSize: 9.2, color: PAL.ink3, align: "right" } });
  pres.defineSlideMaster({ title: "DARK_CONTENT", background: { color: PAL.band }, objects: darkFooter, slideNumber: { x: 12.1, y: 7.08, w: 0.65, h: 0.28, fontSize: 9.2, color: "9AA19B", align: "right" } });

  // =========================================================================
  // SLIDE 1 — DARK COVER WITH REAL PRODUCT PREVIEW
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes(
      "Hook the jury in 10 seconds: 6.3 crore Indian MSMEs drown in 8+ overlapping compliance regimes. Lekha.ai is an honest, multi-channel AI compliance & tax clerk with real screenshots live in production right behind us."
    );
    s.addShape("roundRect", { x: 0.58, y: 0.45, w: 0.44, h: 0.44, fill: { color: PAL.mark }, rectRadius: 0.1, line: { type: "none" } });
    s.addImage({ data: await iconImg("LuHighlighter", PAL.ink), x: 0.68, y: 0.55, w: 0.24, h: 0.24 });
    s.addText("Lekha.ai", { x: 1.12, y: 0.47, w: 1.5, h: 0.4, isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 21, bold: true, color: PAL.white, valign: "middle" });
    addPill(s, { x: 2.7, y: 0.5, w: 3.9, h: 0.34, text: "TECH4BHARAT GAVS 2026 · PS 3.1", fill: PAL.band2, color: PAL.mark, fontSize: 9.2, border: PAL.lineDark });

    s.addText(
      [
        { text: "Send any bill or tax mail.", options: { color: PAL.white, breakLine: true } },
        { text: "Stay compliant on time.", options: { color: PAL.mark } },
      ],
      { x: 0.58, y: 1.25, w: 6.1, h: 1.55, isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 32, bold: true }
    );

    s.addText(
      "An AI compliance & tax clerk for Bharat's 6.3 crore MSMEs on Telegram, WhatsApp, and web. Tracks GST, Income Tax, TDS, PF/ESI, FSSAI & licences — while owners stay 100% in manual control.",
      { x: 0.58, y: 2.82, w: 5.9, h: 1.0, isTextBox: true, margin: 0, fontSize: 14, color: PAL.mutedLight }
    );

    addCard(s, { x: 0.58, y: 4.02, w: 5.9, h: 1.02, fill: PAL.mark, border: null, radius: 0.14 });
    s.addText(
      [
        { text: "Live Working System · Zero Invented Numbers\n", options: { bold: true, fontSize: 13.5, color: PAL.ink, breakLine: true } },
        { text: "10 Lyzr agents · Sarvam EN/HI/KN voice · Forward mail inbox · 4-digit PIN gate", options: { fontSize: 11.5, color: PAL.ink2 } },
      ],
      { x: 0.78, y: 4.14, w: 5.5, h: 0.78, isTextBox: true, margin: 0, valign: "middle" }
    );

    const meta = [
      ["Theme", "03 · MSME Finance & Compliance"],
      ["Team · Category", "wrapchiktech · Agentic AI"],
      ["Reg. ID", "6adc947bd16afa53d622cf0b"],
      ["Pricing Model", "Free ₹0 · Plus ₹399/mo · CA ₹99"],
    ];
    meta.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const mx = 0.58 + col * 3.02, my = 5.3 + row * 0.74;
      addCard(s, { x: mx, y: my, w: 2.88, h: 0.62, fill: PAL.darkCard, border: PAL.lineDark, radius: 0.1 });
      s.addText(k, { x: mx + 0.14, y: my + 0.08, w: 2.6, h: 0.18, isTextBox: true, margin: 0, fontSize: 9.2, color: "9AA19B" });
      s.addText(v, { x: mx + 0.14, y: my + 0.28, w: 2.6, h: 0.24, isTextBox: true, margin: 0, fontSize: 10.6, bold: true, color: PAL.white, fontFace: k === "Reg. ID" ? "Courier New" : THEME.bodyFontFace });
    });

    // Right: Crisp Real Web & Chat Product Previews!
    addScreenMockup(s, {
      x: 6.72, y: 0.52, w: 5.95,
      shotName: "landing_hero", urlLabel: "lekhaai.vercel.app · live hero",
      darkFrame: true,
    });
    addScreenMockup(s, {
      x: 7.42, y: 4.04, w: 4.85,
      shotName: "owner_home", urlLabel: "lekhaai.vercel.app/app · owner command desk",
      darkFrame: true,
    });
  }

  // =========================================================================
  // SLIDE 2 — THE PROBLEM STORY ("One Month Inside Vijaya's Machine Shop")
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Instead of generic statistics, show judges one concrete month at Vijaya Precision Works: how 6 hidden tax/highway failures and non-GST statutory fines cost ₹2.3L+ in a single month."
    );
    addHeader(s, { kicker: "THE PAIN · WHY GST-ONLY TOOLS FAIL", title: "One missed rule costs more than a year of accounting fees" });

    // Top 4 Shock Metrics
    const topStats = [
      { v: "15–20 hrs", l: "Owner time lost every month", c: PAL.ink },
      { v: "8–12%", l: "Annual MSME profit lost to penalties", c: PAL.risk },
      { v: "₹100–200/d", l: "Compounding FSSAI, ROC & TDS late fees", c: PAL.amber },
      { v: "2,00,000", l: "GST mismatch notices reported / yr", c: PAL.blue },
    ];
    topStats.forEach((st, i) => {
      const sx = 0.58 + i * 3.09;
      addCard(s, { x: sx, y: 1.26, w: 2.91, h: 1.06, fill: PAL.white, border: PAL.line, radius: 0.14 });
      s.addText(st.v, { x: sx + 0.18, y: 1.38, w: 2.55, h: 0.44, isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 23, bold: true, color: st.c });
      s.addText(st.l, { x: sx + 0.18, y: 1.84, w: 2.55, h: 0.36, isTextBox: true, margin: 0, fontSize: 10.5, color: PAL.ink2 });
    });

    // 6 Concrete Traps MSMEs Hit (Gauntlet + Non-GST Reality)
    const traps = [
      { n: "01", bg: PAL.amberSoft, tc: PAL.amber, t: "Faded Invoice Number in Paper Bag", d: "Billing apps guess or drop faded digits; missing bill numbers forfeit input tax credit at month-end." },
      { n: "02", bg: PAL.riskSoft, tc: PAL.risk, t: "Supplier Didn't File GSTR-1 (₹54,000 Lost)", d: "Under IMS & GSTR-2B, when Hosur Castings fails to file, the buyer loses ₹54,000 cash with zero warning." },
      { n: "03", bg: PAL.riskSoft, tc: PAL.risk, t: "Section 17(5) Blocked Credit Trap", d: "Office catering bills claimed by mistake trigger GST scrutiny and interest penalties." },
      { n: "04", bg: PAL.blueSoft, tc: PAL.blue, t: "180-Day Challan & 8-Hr Highway Window", d: "Dispatched goods on an expired/190-day challan suffer 200% GST s.129 detention fines (₹1,80,000+)." },
      { n: "05", bg: PAL.amberSoft, tc: PAL.amber, t: "Beyond GST: FSSAI D1, TDS, PF/ESI & ROC", d: "Owners juggle 8+ non-GST calendars; FSSAI Form D1 & ROC AOC-4 add ₹100/day uncapped fees." },
      { n: "06", bg: PAL.markSoft, tc: PAL.ink, t: "Critical TRACES / EPFO Mail Ignored", d: "Urgent short-payment alerts and CTO pollution renewals sit buried in personal Gmail until due dates pass." },
    ];
    for (let i = 0; i < traps.length; i++) {
      const tr = traps[i], col = i % 3, row = Math.floor(i / 3);
      const tx = 0.58 + col * 4.12, ty = 2.54 + row * 1.98;
      addCard(s, { x: tx, y: ty, w: 3.92, h: 1.78, fill: PAL.white, border: PAL.line, radius: 0.14 });
      addPill(s, { x: tx + 0.18, y: ty + 0.18, w: 0.44, h: 0.28, text: tr.n, fill: tr.bg, color: tr.tc, fontSize: 10 });
      s.addText(tr.t, { x: tx + 0.18, y: ty + 0.54, w: 3.56, h: 0.4, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: PAL.ink });
      s.addText(tr.d, { x: tx + 0.18, y: ty + 0.96, w: 3.56, h: 0.72, isTextBox: true, margin: 0, fontSize: 10.6, color: PAL.ink2 });
    }

    addCard(s, { x: 0.58, y: 6.46, w: 12.17, h: 0.44, fill: PAL.band, border: null, radius: 0.1 });
    s.addText("Every one of these 6 failure modes is reproduced live inside our Vijaya Precision Works gauntlet (/demo?as=gauntlet).", {
      x: 0.78, y: 6.46, w: 11.77, h: 0.44, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 11, bold: true, color: PAL.mark,
    });
  }

  // =========================================================================
  // SLIDE 3 — THREE ROLE-DISTINCT WORKSPACES (WITH REAL RETINA SCREENSHOTS!)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Show judges real product polish: three distinct, zero-confusion interfaces tailored to each user — Shop Owner Command Desk (warm paper + yellow highlight), Accountant Navy Workbench (/ca), and JanAI Café Assisted Kiosk (/janai)."
    );
    addHeader(s, { kicker: "DESIGNED FOR CLARITY · REAL PRODUCT SCREENSHOTS", title: "Three unmistakable workspaces — one for every role" });

    const roles = [
      {
        x: 0.58, shot: "owner_home", url: "/app · Shop Owner Desk",
        title: "Shop Owner Workspace",
        tag: "WARM COUNTER PAPER", tagBg: PAL.mark, tagCol: PAL.ink,
        d: "Action radar shows overdue dates, bills waiting, Credit Guard & Truck alerts at a glance — with inline manual editing & PIN approval.",
      },
      {
        x: 4.71, shot: "ca_clients", url: "/ca · Navy Practice Console",
        title: "Accountant Workbench",
        tag: "DEEP NAVY SLATE CONSOLE", tagBg: PAL.blue, tagCol: PAL.white,
        d: "Multi-client dashboard flagging overdue compliance, at-risk tax credit, bulk draft returns, notice Part-B drafts & live referral ledger.",
      },
      {
        x: 8.84, shot: "janai_kiosk", url: "/janai · Assisted Kiosk",
        title: "JanAI Café Kiosk Mode",
        tag: "HIGH-CONTRAST KIOSK", tagBg: PAL.band, tagCol: PAL.mark,
        d: "Community operator captures bills for low-literacy shops — gated behind spoken consent in local language & owner Café PIN (2468).",
      },
    ];
    for (const r of roles) {
      addCard(s, { x: r.x, y: 1.24, w: 3.91, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
      const usedH = addScreenMockup(s, { x: r.x + 0.14, y: 1.4, w: 3.63, shotName: r.shot, urlLabel: r.url });
      const infoY = 1.4 + usedH + 0.18;
      addPill(s, { x: r.x + 0.2, y: infoY, w: 2.0, h: 0.26, text: r.tag, fill: r.tagBg, color: r.tagCol, fontSize: 8.2 });
      s.addText(r.title, { x: r.x + 0.2, y: infoY + 0.34, w: 3.51, h: 0.32, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: PAL.ink });
      s.addText(r.d, { x: r.x + 0.2, y: infoY + 0.72, w: 3.51, h: 1.05, isTextBox: true, margin: 0, fontSize: 10.8, color: PAL.ink2 });
    }
  }

  // =========================================================================
  // SLIDE 4 — OVERALL COMPLIANCE CALENDAR & INBOX (REAL SCREENSHOTS)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Show the Compliance Calendar and Compliance Inbox working side-by-side in production: urgent tasks due this week stand out on warm gold, every rule shows a color-coded law badge (GST, TDS/IT, PF/Labour, FSSAI, Custom), and forwarded mail auto-closes obligations."
    );
    addHeader(s, { kicker: "OVERALL COMPLIANCE · BEYOND GST", title: "Every legal deadline & forwarded tax email in one calm workflow" });

    // Left: Compliance Calendar real screenshot + highlights
    addCard(s, { x: 0.58, y: 1.24, w: 5.95, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.76, y: 1.4, w: 5.59, shotName: "owner_compliance", urlLabel: "lekhaai.vercel.app/app/compliance" });
    s.addText(
      [
        { text: "1. Personalized Legal Schedule + Manual Control\n", options: { bold: true, fontSize: 13.5, color: PAL.ink, breakLine: true } },
        { text: "• 6 plain questions set exact GST, IT Act 2025, TDS, PF/ESI, FSSAI D1 & ROC dates.\n", options: { fontSize: 10.6, color: PAL.ink2, breakLine: true } },
        { text: "• Urgent weekly banner + color-coded tags + Add Custom / Pause Reminders.", options: { fontSize: 10.6, color: PAL.safe, bold: true } },
      ],
      { x: 0.76, y: 5.38, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );

    // Right: Compliance Inbox real screenshot + highlights
    addCard(s, { x: 6.8, y: 1.24, w: 5.95, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 6.98, y: 1.4, w: 5.59, shotName: "owner_inbox", urlLabel: "lekhaai.vercel.app/app/compliance/inbox" });
    s.addText(
      [
        { text: "2. Forwarded Mail Inbox (hi@lekhaai.xyz)\n", options: { bold: true, fontSize: 13.5, color: PAL.ink, breakLine: true } },
        { text: "• Reads forwarded TRACES, EPFO, ESIC, FSSAI & KSPCB mails via Inbox agent.\n", options: { fontSize: 10.6, color: PAL.ink2, breakLine: true } },
        { text: "• Auto-closes done items, drops OTPs immediately & deletes promo emails.", options: { fontSize: 10.6, color: PAL.blue, bold: true } },
      ],
      { x: 6.98, y: 5.38, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );
  }

  // =========================================================================
  // SLIDE 5 — PROTECTING RUPEES: CREDIT GUARD & HIGHWAY TRUCK SHIELD (REAL SHOTS)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Show exact rupee protection on /app/credit and /app/trucks: green-vs-red segmented ITC bar highlights Hosur Castings ₹54,000 waiting for owner OK before sending a supplier chase; Truck Shield dark consignment header warns before 8h s.129 expiry."
    );
    addHeader(s, { kicker: "PROACTIVE PROTECTION · REAL PRODUCT SHOTS", title: "Catches ₹54,000 lost credit & ₹1,80,000 truck fines before impact" });

    addCard(s, { x: 0.58, y: 1.24, w: 5.95, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.76, y: 1.4, w: 5.59, shotName: "owner_credit", urlLabel: "lekhaai.vercel.app/app/credit" });
    s.addText(
      [
        { text: "Credit Guard (GSTR-2B / IMS Vault)\n", options: { bold: true, fontSize: 13.5, color: PAL.safe, breakLine: true } },
        { text: "Matches uploaded GSTR-2B against bills, isolates non-filing suppliers at top, tracks filing reliability & drafts WhatsApp reminders only sent on owner OK.", options: { fontSize: 10.6, color: PAL.ink2 } },
      ],
      { x: 0.76, y: 5.38, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );

    addCard(s, { x: 6.8, y: 1.24, w: 5.95, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 6.98, y: 1.4, w: 5.59, shotName: "owner_trucks", urlLabel: "lekhaai.vercel.app/app/trucks" });
    s.addText(
      [
        { text: "Highway Truck Shield (180-Day & 8-Hr Guard)\n", options: { bold: true, fontSize: 13.5, color: PAL.risk, breakLine: true } },
        { text: "Blocks e-way generation on >180-day delivery challans, shares Part-B driver links with zero login & warns before 8-hour highway expiries.", options: { fontSize: 10.6, color: PAL.ink2 } },
      ],
      { x: 6.98, y: 5.38, w: 5.59, h: 1.3, isTextBox: true, margin: 0, valign: "top" }
    );
  }

  // =========================================================================
  // SLIDE 6 — ARCHITECTURE: 10 LYZR AGENTS + SARVAM + DETERMINISTIC ENGINE
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes(
      "Explain why judges should trust the engineering: 10 single-purpose Lyzr agents + Sarvam voice loop + QStash 5-min cron + IMAP mail poller + Postgres pgvector + deterministic TypeScript calculations (zero AI arithmetic)."
    );
    addHeader(s, { kicker: "ENGINEERING MOAT", title: "10 specialized Lyzr agents, Sarvam voice, zero AI arithmetic", dark: true });

    const agents = [
      ["01 Router", "Language & intent"],
      ["02 Reader", "Vision bill OCR"],
      ["03 Verifier", "Dual-pass cross-check"],
      ["04 Intake", "Line cleanup"],
      ["05 Credit Guard", "2B & supplier chase"],
      ["06 Truck Shield", "Part-B & 8h guard"],
      ["07 Return", "GSTR-1/3B explain"],
      ["08 Compliance Rules", "48 GST & FSSAI laws"],
      ["09 Notice Triage", "DRC-01B/C & ASMT-10"],
      ["10 Compliance Inbox", "hi@ tax mail reader"],
    ];
    for (let i = 0; i < agents.length; i++) {
      const col = i % 5, row = Math.floor(i / 5);
      const ax = 0.58 + col * 2.46, ay = 1.26 + row * 0.86;
      addCard(s, { x: ax, y: ay, w: 2.32, h: 0.72, fill: PAL.darkCard, border: i >= 7 ? PAL.mark : PAL.lineDark, radius: 0.1 });
      s.addText(agents[i][0], { x: ax + 0.12, y: ay + 0.08, w: 2.08, h: 0.28, isTextBox: true, margin: 0, fontSize: 11.2, bold: true, color: PAL.mark });
      s.addText(agents[i][1], { x: ax + 0.12, y: ay + 0.36, w: 2.08, h: 0.26, isTextBox: true, margin: 0, fontSize: 9.8, color: PAL.mutedLight });
    }

    // 4 Engineering Guarantee Pillars below agents
    const cols = [
      {
        icon: "LuMic", bg: PAL.mark, ic: PAL.ink, title: "Sarvam AI Voice Loop",
        d: "Saaras v4 transcribes spoken English, Hindi, Kannada & mixed code-switched audio; Bulbul v4 sends natural audio replies and voices Story Mode.",
      },
      {
        icon: "LuCalculator", bg: PAL.safeSoft, ic: PAL.safe, title: "100% Deterministic Maths",
        d: "Every tax total, ITC eligible credit, late fee, statutory deadline, and notice day-clock is computed by tested TypeScript code — LLMs never do arithmetic.",
      },
      {
        icon: "LuDatabase", bg: PAL.blueSoft, ic: PAL.blue, title: "Postgres + pgvector + Outbox",
        d: "Single Postgres ledger backs Web, Telegram & WhatsApp. QStash cron polls IMAP hi@ mail & retries failed portal/bot deliveries automatically.",
      },
      {
        icon: "LuFlaskConical", bg: PAL.amberSoft, ic: PAL.amber, title: "Honest SIMULATED Portal",
        d: "Swappable src/portal/ connector implements e-way, filing ARN & outage recovery today and swaps cleanly to licensed GSP credentials post-hackathon.",
      },
    ];
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i], cx = 0.58 + i * 3.09;
      addCard(s, { x: cx, y: 3.2, w: 2.91, h: 3.52, fill: PAL.darkCard, border: PAL.lineDark, radius: 0.14 });
      await addIconBadge(s, { x: cx + 0.2, y: 3.44, size: 0.48, bg: c.bg, iconName: c.icon, iconColor: c.ic });
      s.addText(c.title, { x: cx + 0.2, y: 4.1, w: 2.51, h: 0.5, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: PAL.white });
      s.addText(c.d, { x: cx + 0.2, y: 4.7, w: 2.51, h: 1.8, isTextBox: true, margin: 0, fontSize: 11, color: PAL.mutedLight });
    }
  }

  // =========================================================================
  // SLIDE 7 — TRUST, SMART ROUTING & MANUAL CONTROL
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Emphasize what wins owner & regulator confidence: dual-pass disagreement asks instead of guessing, FSSAI/trade questions link directly to FoSCoS/NSWS instead of accountant, and inline web overrides + 4-digit PIN audit keep humans in charge."
    );
    addHeader(s, { kicker: "TRUST & MANUAL CONTROL", title: "Honest AI that never guesses — and hands control back to the owner" });

    // Left: Real Return UI Screenshot (showing Draft PIN Vault & Manual Controls)
    addCard(s, { x: 0.58, y: 1.24, w: 5.55, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.74, y: 1.4, w: 5.23, shotName: "owner_return", urlLabel: "lekhaai.vercel.app/app/return/2026-11" });
    s.addText(
      [
        { text: "Zero Auto-Filing · Every Rupee Traceable to Its Bill\n", options: { bold: true, fontSize: 13, color: PAL.ink, breakLine: true } },
        { text: "Click any GSTR-3B figure to inspect underlying bills; export Tally Excel, GSTR-1 JSON, PDF or approve manually via 4-digit PIN (1234).", options: { fontSize: 10.6, color: PAL.ink2 } },
      ],
      { x: 0.74, y: 5.1, w: 5.23, h: 1.55, isTextBox: true, margin: 0, valign: "top" }
    );

    // Right: 4 Strong Trust Pillars
    const controls = [
      {
        icon: "LuGitBranch", bg: PAL.safeSoft, ic: PAL.safe,
        t: "Domain-Split Escalation (FSSAI -> FoSCoS, Tax -> CA)",
        d: "Tax unknowns escalate to the linked Accountant (/ca/questions). Operational & licensing queries (FSSAI, Shops Act, Trade/Factory NOC, PF/ESI, Udyam) answer from 48 laws or link directly to official portals (foscos.fssai.gov.in, nsws.gov.in).",
      },
      {
        icon: "LuPencilLine", bg: PAL.markSoft, ic: PAL.ink,
        t: "Inline Web Overrides + Custom Reminders",
        d: "Owners can edit any parsed bill field directly on /app/bills/[id], add unlimited custom deadlines, reschedule mail-detected due dates, or pause all reminders with one click.",
      },
      {
        icon: "LuScanEye", bg: PAL.blueSoft, ic: PAL.blue,
        t: "Dual-Pass Cross-Check (Reader + Verifier)",
        d: "Two models inspect invoice numbers, GSTINs, tax & totals independently. Any mismatch becomes a single clear Yes/Fix confirmation question.",
      },
      {
        icon: "LuLock", bg: PAL.riskSoft, ic: PAL.risk,
        t: "Append-Only Audit Log & Data Sovereignty",
        d: "DB triggers prevent silent audit-history deletion. Owners can run 'export' (ZIP) or 'delete' (hard erase) directly in chat or web.",
      },
    ];
    for (let i = 0; i < controls.length; i++) {
      const c = controls[i], cy = 1.24 + i * 1.44;
      addCard(s, { x: 6.38, y: cy, w: 6.37, h: 1.3, fill: PAL.white, border: PAL.line, radius: 0.14 });
      await addIconBadge(s, { x: 6.56, y: cy + 0.22, size: 0.44, bg: c.bg, iconName: c.icon, iconColor: c.ic });
      s.addText(c.t, { x: 7.14, y: cy + 0.14, w: 5.42, h: 0.3, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: PAL.ink });
      s.addText(c.d, { x: 7.14, y: cy + 0.46, w: 5.42, h: 0.74, isTextBox: true, margin: 0, fontSize: 10.4, color: PAL.ink2 });
    }
  }

  // =========================================================================
  // SLIDE 8 — PRICING, UNIT ECONOMICS & FLYWHEEL (WITH NATIVE CHART!)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_CONTENT" });
    s.addNotes(
      "Present our crisp pricing & profitable economics: Free Starter pulls shops in; Owner Plus at ₹399/mo achieves ~85% gross margin over ~₹60 AI cost; Accountant Partner at ₹99–149/seat gives us negative-CAC B2B2B distribution."
    );
    addHeader(s, { kicker: "MONETIZATION & UNIT ECONOMICS", title: "Free wedge for MSMEs. High-margin SaaS via Plus & Accountants.", dark: true });

    const tiers = [
      {
        name: "Starter Owner", price: "₹0", per: "Free forever", sub: "Core compliance for every MSME", hi: false,
        feats: ["8+ legal compliance calendar + custom tasks", "hi@lekhaai.xyz inbox & licence alerts", "Monthly bill checks, Credit Guard & PIN draft"],
      },
      {
        name: "Owner Plus", price: "₹399", per: "/ month", sub: "or ₹299 / mo billed yearly · ~85% margin", hi: true,
        feats: ["Unlimited bills, e-way bills & forwarded mail", "Sarvam AI voice notes & replies (EN/HI/KN)", "Notice Part-B drafts, JanAI Café & priority alerts"],
      },
      {
        name: "Accountant Partner", price: "₹99", per: "/ client / mo", sub: "₹149 Pro w/ Scrutiny Pack + 20% share", hi: false,
        feats: ["Multi-client compliance & credit risk console", "One-click bulk return review (24h owner stop)", "Tally Excel & Scrutiny ZIPs + referral ledger"],
      },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i], tx = 0.58 + i * 2.52;
      addCard(s, { x: tx, y: 1.24, w: 2.38, h: 3.65, fill: t.hi ? PAL.mark : PAL.darkCard, border: t.hi ? null : PAL.lineDark, radius: 0.14 });
      s.addText(t.name, { x: tx + 0.16, y: 1.38, w: 2.06, h: 0.28, isTextBox: true, margin: 0, fontSize: 12, bold: true, color: t.hi ? PAL.ink : PAL.mutedLight });
      s.addText(t.price, { x: tx + 0.16, y: 1.7, w: 2.06, h: 0.44, isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: t.hi ? PAL.ink : PAL.mark });
      s.addText(t.per, { x: tx + 0.16, y: 2.16, w: 2.06, h: 0.24, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: t.hi ? PAL.ink2 : PAL.mutedLight });
      s.addText(t.sub, { x: tx + 0.16, y: 2.44, w: 2.06, h: 0.36, isTextBox: true, margin: 0, fontSize: 9.2, bold: true, color: t.hi ? PAL.ink : PAL.mark });
      s.addShape("line", { x: tx + 0.16, y: 2.86, w: 2.06, h: 0, line: { color: t.hi ? "D4B238" : PAL.lineDark, width: 0.8 } });
      s.addText(
        t.feats.map((f, idx) => ({ text: f, options: { bullet: true, breakLine: idx < t.feats.length - 1, paraSpaceAfter: 5 } })),
        { x: tx + 0.16, y: 2.98, w: 2.06, h: 1.8, isTextBox: true, margin: 0, fontSize: 9.8, color: t.hi ? PAL.ink : PAL.white }
      );
    }

    // Right side: Native Economics Bar Chart (Revenue vs Cost per business/mo in ₹)
    addCard(s, { x: 8.16, y: 1.24, w: 4.59, h: 3.65, fill: PAL.white, border: null, radius: 0.14 });
    s.addChart(
      pres.ChartType.bar,
      [
        { name: "Monthly ₹", labels: ["Infra + AI Cost", "CA Pro Seat", "Plus (Yearly)", "Plus (Monthly)"], values: [60, 149, 299, 399] },
      ],
      {
        x: 8.28, y: 1.36, w: 4.35, h: 3.4,
        barDir: "col",
        showTitle: true,
        title: "Unit Economics per Business (₹ / mo)",
        titleFontFace: "+mn-lt", titleFontSize: 12, titleColor: PAL.ink,
        showLegend: false, showValue: true,
        dataLabelPosition: "outEnd", dataLabelColor: PAL.ink, dataLabelFontSize: 10.5,
        chartColors: [PAL.risk, PAL.blue, PAL.safe, PAL.amber],
        catAxisLabelColor: PAL.ink2, catAxisLabelFontSize: 9.5,
        valAxisLabelColor: PAL.ink3, valAxisLabelFontSize: 9,
        valAxisMaxVal: 460,
        valGridLine: { color: PAL.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    // Bottom CA Flywheel Card
    addCard(s, { x: 0.58, y: 5.08, w: 12.17, h: 1.72, fill: PAL.darkCard, border: PAL.mark, radius: 0.14 });
    await addIconBadge(s, { x: 0.82, y: 5.42, size: 0.56, bg: PAL.mark, iconName: "LuHandshake", iconColor: PAL.ink });
    s.addText(
      [
        { text: "Built-in CA Distribution Flywheel (/ca/earnings)\n", options: { bold: true, fontSize: 14.5, color: PAL.mark, breakLine: true } },
        { text: "Each Accountant shares their personal QR code (/r/CODE) to onboard 20–200 MSME clients with zero customer-acquisition spend:\n", options: { fontSize: 11.5, color: PAL.white, breakLine: true } },
        { text: "₹200 instant activation commission on first approved return  +  20% recurring share of Owner Plus for 12 months  ->  Self-funding Bharat GTM.", options: { fontSize: 11.2, bold: true, color: PAL.mutedLight } },
      ],
      { x: 1.56, y: 5.2, w: 10.95, h: 1.48, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 9 — GTM, DEFENSIBILITY & COMMUNITY IMPACT
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Show how we reach 6.3 Cr MSMEs sustainably and create livelihoods across small towns."
    );
    addHeader(s, { kicker: "GO-TO-MARKET & MOAT", title: "Why billing apps miss this — and how Lekha scales across Bharat" });

    addCard(s, { x: 0.58, y: 1.24, w: 5.95, h: 2.15, fill: PAL.white, border: PAL.line, radius: 0.14 });
    s.addText("Why Vyapar / Tally Don't Solve This", { x: 0.8, y: 1.38, w: 5.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: PAL.ink });
    s.addText(
      [
        "Desktop billing software waits for owners to type structured invoices",
        "Zero tracking of FSSAI D1, PF/ESI, State PT, ROC DIR-3 or forwarded TRACES mail",
        "Reactive month-end reports find lost tax credit after deadlines expire",
      ].map((t, idx) => ({ text: t, options: { bullet: true, breakLine: idx < 2, paraSpaceAfter: 6 } })),
      { x: 0.8, y: 1.76, w: 5.5, h: 1.5, isTextBox: true, margin: 0, fontSize: 11.2, color: PAL.ink2 }
    );

    addCard(s, { x: 6.8, y: 1.24, w: 5.95, h: 2.15, fill: PAL.band, border: null, radius: 0.14 });
    s.addText("Lekha.ai Defensible Advantage", { x: 7.02, y: 1.38, w: 5.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: PAL.mark });
    s.addText(
      [
        "Zero-typing capture from WhatsApp/Telegram photos, Sarvam voice & hi@ mail",
        "Consent-based supplier filing-habit score improves Credit Guard every month",
        "Adding new states or languages requires only JSON config & compliance rules",
      ].map((t, idx) => ({ text: t, options: { bullet: true, breakLine: idx < 2, paraSpaceAfter: 6 } })),
      { x: 7.02, y: 1.76, w: 5.5, h: 1.5, isTextBox: true, margin: 0, fontSize: 11.2, color: PAL.white }
    );

    s.addText("5-Phase Bharat Rollout", { x: 0.58, y: 3.56, w: 4.5, h: 0.3, isTextBox: true, margin: 0, fontSize: 14, bold: true, color: PAL.ink });
    const phases = [
      { n: "1", t: "90-Day Pilot", d: "3 CAs & 10 Peenya shops; validate ₹399 Plus", bg: PAL.blueSoft, ic: PAL.blue },
      { n: "2", t: "Local Hubs", d: "Trade associations, truckers & JanAI Cafés", bg: PAL.safeSoft, ic: PAL.safe },
      { n: "3", t: "CA Flywheel", d: "QR client onboarding (₹200 + 20% share)", bg: PAL.markSoft, ic: PAL.ink },
      { n: "4", t: "Pan-India Config", d: "Expand States & languages via rule files", bg: PAL.amberSoft, ic: PAL.amber },
      { n: "5", t: "Credit Add-ons", d: "Consent-shared GST flow unlocks MSME credit", bg: PAL.riskSoft, ic: PAL.risk },
    ];
    for (let i = 0; i < phases.length; i++) {
      const p = phases[i], px = 0.58 + i * 2.47;
      addCard(s, { x: px, y: 3.92, w: 2.31, h: 1.78, fill: PAL.white, border: PAL.line, radius: 0.14 });
      addPill(s, { x: px + 0.16, y: 4.08, w: 0.36, h: 0.28, text: p.n, fill: p.bg, color: p.ic, fontSize: 10 });
      s.addText(p.t, { x: px + 0.16, y: 4.44, w: 1.99, h: 0.28, isTextBox: true, margin: 0, fontSize: 12.5, bold: true, color: PAL.ink });
      s.addText(p.d, { x: px + 0.16, y: 4.78, w: 1.99, h: 0.8, isTextBox: true, margin: 0, fontSize: 10.5, color: PAL.ink2 });
    }

    addCard(s, { x: 0.58, y: 5.88, w: 12.17, h: 0.96, fill: PAL.markSoft, border: PAL.mark, radius: 0.14 });
    await addIconBadge(s, { x: 0.8, y: 6.13, size: 0.46, bg: PAL.ink, iconName: "LuUsers", iconColor: PAL.mark });
    s.addText(
      [
        { text: "Livelihoods & Local Impact: ", options: { bold: true, color: PAL.ink } },
        { text: "Accountants serve 2x MSMEs without extra staff; JanAI Café operators earn recurring commission at community counters; local youth become trained compliance helpers.", options: { color: PAL.ink2 } },
      ],
      { x: 1.4, y: 5.96, w: 11.15, h: 0.8, isTextBox: true, margin: 0, valign: "middle", fontSize: 11.8 }
    );
  }

  // =========================================================================
  // SLIDE 10 — VERIFIED EVALS & TIME SAVED (REAL /ca/evals SCREENSHOT + CHART)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "LIGHT_CONTENT" });
    s.addNotes(
      "Show verified engineering proof — no cherry-picked screenshots: show the live /ca/evals page straight from our test run alongside our horizontal bar chart comparing monthly paperwork hours."
    );
    addHeader(s, { kicker: "MEASURED EVALUATION & PROOF", title: "Verified E2E: offline math, live AI vision & Playwright" });

    // Left: Real /ca/evals screenshot
    addCard(s, { x: 0.58, y: 1.24, w: 6.1, h: 5.62, fill: PAL.white, border: PAL.line, radius: 0.16 });
    addScreenMockup(s, { x: 0.74, y: 1.4, w: 5.78, shotName: "ca_evals", urlLabel: "lekhaai.vercel.app/ca/evals · live benchmark ledger" });
    s.addText(
      "6/6 gauntlet · 10/10 notice math & drafts · 30/30 live rule answers · 40/40 rule retrieval · 100% bill fields (10-bill sample, p95 12.0s) · 113 unit tests · 9/9 Playwright E2E.",
      { x: 0.74, y: 5.44, w: 5.78, h: 1.2, isTextBox: true, margin: 0, fontSize: 11, bold: true, color: PAL.safe }
    );

    // Right top: Native Horizontal Bar Chart
    addCard(s, { x: 6.9, y: 1.24, w: 5.85, h: 3.16, fill: PAL.white, border: PAL.line, radius: 0.14 });
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Hours / month", labels: ["With Lekha.ai", "Accountant only", "Manual / Bag"], values: [5, 15, 20] }],
      {
        x: 7.06, y: 1.34, w: 5.53, h: 2.96,
        barDir: "bar",
        showTitle: true, title: "Owner hours on compliance & paperwork / month",
        titleFontFace: "+mn-lt", titleFontSize: 12, titleColor: PAL.ink,
        showLegend: false, showValue: true,
        dataLabelPosition: "outEnd", dataLabelColor: PAL.ink, dataLabelFontSize: 11,
        chartColors: [PAL.safe, PAL.amber, PAL.risk],
        catAxisLabelColor: PAL.ink, catAxisLabelFontSize: 10.5,
        valAxisLabelColor: PAL.ink3, valAxisLabelFontSize: 9.5, valAxisMaxVal: 24,
        valGridLine: { color: PAL.line, size: 0.5 }, catGridLine: { style: "none" },
      }
    );

    // Right bottom: 4 Verified KPI Cards
    const evals = [
      { v: "6 / 6", l: "Gauntlet mistakes caught", c: PAL.safe },
      { v: "30 / 30", l: "Live rule Qs + 100% cited/honest", c: PAL.blue },
      { v: "100% · 12s", l: "Bills.read p95 on 10-bill run", c: PAL.amber },
      { v: "113 + 9", l: "Unit + Playwright E2E green", c: PAL.ink },
    ];
    for (let i = 0; i < evals.length; i++) {
      const k = evals[i], col = i % 2, row = Math.floor(i / 2);
      const kx = 6.9 + col * 2.98, ky = 4.58 + row * 1.16;
      addCard(s, { x: kx, y: ky, w: 2.87, h: 1.04, fill: PAL.white, border: PAL.line, radius: 0.12 });
      s.addText(k.v, { x: kx + 0.16, y: ky + 0.12, w: 2.55, h: 0.42, isTextBox: true, margin: 0, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: k.c });
      s.addText(k.l, { x: kx + 0.16, y: ky + 0.58, w: 2.55, h: 0.36, isTextBox: true, margin: 0, fontSize: 10, color: PAL.ink2 });
    }
  }

  // =========================================================================
  // SLIDE 11 — LIVE DEMO & JUDGE ACCESS (REAL /try + /story SHOTS + QR)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "DARK_COVER" });
    s.addNotes(
      "Invite judges to scan the QR code and test Lekha.ai live on their own phone right now — including asking an FSSAI licensing question, testing the 6-mistake gauntlet, and playing the Sarvam-voiced Story Mode."
    );
    addHeader(s, { kicker: "LIVE NOW · TEST ON YOUR PHONE", title: "Scan to try Lekha.ai live — or open the demo doors", dark: true });

    // Left: Two Framed Live Product Shots (/try & /story)
    addScreenMockup(s, {
      x: 0.58, y: 1.24, w: 3.9,
      shotName: "try_chat", urlLabel: "/try · live bot & chat",
      caption: "Live Chat + Telegram + Voice", darkFrame: true,
    });
    addScreenMockup(s, {
      x: 4.66, y: 1.24, w: 3.9,
      shotName: "story_mode", urlLabel: "/story · Sarvam Bulbul v4",
      caption: "Narrated Story Walkthrough", darkFrame: true,
    });

    // Bottom Left: Real vs Simulated Transparency Panel
    addCard(s, { x: 0.58, y: 4.56, w: 3.9, h: 2.34, fill: PAL.darkCard, border: PAL.safe, radius: 0.14 });
    s.addText("REAL IN PRODUCTION", { x: 0.78, y: 4.72, w: 3.5, h: 0.26, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: PAL.mark });
    s.addText(
      ["Dual-pass bill OCR & checks", "8+ legal calendars & hi@ mail inbox", "GSTR-2B matching, Tally & Scrutiny ZIP", "Telegram bot, web app & PIN audit log"].map((t, i) => ({
        text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 4 },
      })),
      { x: 0.78, y: 5.04, w: 3.5, h: 1.7, isTextBox: true, margin: 0, fontSize: 10.5, color: PAL.white }
    );

    addCard(s, { x: 4.66, y: 4.56, w: 3.9, h: 2.34, fill: PAL.darkCard, border: PAL.amber, radius: 0.14 });
    s.addText("SIMULATED & LABELLED", { x: 4.86, y: 4.72, w: 3.5, h: 0.26, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: PAL.mark });
    s.addText(
      ["Mock GST portal (e-way & filing ARN)", "Demo supplier filings & referral ledger", "WhatsApp Cloud API (built, awaiting Meta)", "Demo doors: /demo?as=gauntlet|accountant|janai"].map((t, i) => ({
        text: t, options: { bullet: true, breakLine: i < 3, paraSpaceAfter: 4 },
      })),
      { x: 4.86, y: 5.04, w: 3.5, h: 1.7, isTextBox: true, margin: 0, fontSize: 10.2, color: PAL.mutedLight }
    );

    // Right: Standee QR Card
    addCard(s, { x: 8.8, y: 1.24, w: 3.95, h: 5.66, fill: PAL.white, border: null, radius: 0.2 });
    addCard(s, { x: 8.8, y: 1.24, w: 3.95, h: 0.68, fill: PAL.mark, border: null, radius: 0.2 });
    s.addText("Lekha.ai · Judge Access", { x: 8.95, y: 1.29, w: 3.65, h: 0.58, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: THEME.headFontFace, fontSize: 16.5, bold: true, color: PAL.ink });
    s.addImage({ data: await qrImg("https://lekhaai.vercel.app/try"), x: 9.38, y: 2.22, w: 2.8, h: 2.8 });
    s.addText("Scan to open /try", { x: 8.95, y: 5.26, w: 3.65, h: 0.36, isTextBox: true, margin: 0, align: "center", fontFace: THEME.headFontFace, fontSize: 19, bold: true, color: PAL.ink });
    s.addText("lekhaai.vercel.app/try", { x: 8.95, y: 5.66, w: 3.65, h: 0.3, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 11.5, bold: true, color: PAL.blue });
    s.addText("Team wrapchiktech · Thank you!", { x: 8.95, y: 6.24, w: 3.65, h: 0.28, isTextBox: true, margin: 0, align: "center", fontSize: 11, color: PAL.ink3 });
  }

  mkdirSync("docs", { recursive: true });
  const outRepo = path.resolve("docs/Lekha.AI_Tech4Bharat_Deck_Winning.pptx");
  const outDownloads = "/home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck_Winning.pptx";
  await pres.writeFile({ fileName: outRepo });
  await applyTheme(outRepo, THEME);
  copyFileSync(outRepo, outDownloads);
  console.log(`Built Winning Deck:\n  - ${outRepo}\n  - ${outDownloads}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
