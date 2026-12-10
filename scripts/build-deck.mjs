/**
 * Builds the updated Lekha.ai presentation (.pptx) faithfully matching the visual design
 * language of the original Lekha.AI_Tech4Bharat_Deck.pdf:
 *   - Crisp pure-white (#FFFFFF) slides
 *   - Top-left "Lekha.ai" purple-bordered oval pill (#7D4FB1)
 *   - Top-right stacked "TECH4BHARAT / GAVS HACKATHON" badge
 *   - Full-width royal blue (#0070C0) footer bar with slide number
 *   - Pastel rounded-rect cards with crisp navy/amber borders, navy Lucide icons,
 *     and black + crimson-red (#D93025) inline highlight typography
 *   - Hex honeycomb cover, layered color-coded architecture bands + approval diamond,
 *     5-chevron GTM strip, and native bar chart with real category labels
 *
 * Outputs:
 *   - docs/Lekha.AI_Tech4Bharat_Deck.pptx
 *   - /home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck_v2.pptx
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
  name: "Lekha Original Academic",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1E293B",
    lt1: "FFFFFF",
    dk2: "475569",
    lt2: "F1F3F6",
    accent1: "1C4482", // Deep Navy
    accent2: "D93025", // Crimson Red emphasis
    accent3: "D97706", // Warm Amber/Orange
    accent4: "0070C0", // Royal Blue footer
    accent5: "127A52", // Emerald Teal
    accent6: "7D4FB1", // Oval Purple
    hlink: "0070C0",
    folHlink: "475569",
  },
};

const PAL = {
  white: "FFFFFF",
  ink: "111827",
  ink2: "374151",
  muted: "4B5563",
  navy: "1C4482",
  footerBlue: "0070C0",
  red: "D93025",
  orange: "D97706",
  purple: "7D4FB1",
  emerald: "127A52",
  plum: "6B4C9A",
  rust: "C85A17",
  olive: "8C701B",

  // Signature pastel card fills
  blueFill: "E3EFF8",
  mintFill: "E2F3E8",
  creamFill: "FFF4CC",
  peachFill: "FCECD9",
  roseFill: "FCE6E8",
  lavFill: "EBE9F7",
  greyFill: "F1F3F6",
  greyBorder: "9CA3AF",
};

const iconCache = new Map();
async function iconImg(name, colorHex, size = 256) {
  const key = `${name}:${colorHex}:${size}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const Icon = Lu[name];
  if (!Icon) throw new Error(`Missing react-icon: ${name}`);
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Icon, { color: `#${colorHex}`, size, strokeWidth: 2.2 })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  const data = "image/png;base64," + buf.toString("base64");
  iconCache.set(key, data);
  return data;
}

async function qrImg(url) {
  const buf = await QRCode.toBuffer(url, { width: 512, margin: 1, color: { dark: "#1C4482", light: "#FFFFFF" } });
  return "image/png;base64," + buf.toString("base64");
}

const shotCache = new Map();
function shotImg(name) {
  if (shotCache.has(name)) return shotCache.get(name);
  const p = path.join(SHOT_DIR, `${name}.png`);
  if (!existsSync(p)) throw new Error(`Missing screenshot: ${p}`);
  const data = "image/png;base64," + readFileSync(p).toString("base64");
  shotCache.set(name, data);
  return data;
}

function addFramedShot(slide, { x, y, w, shotName, label, border = PAL.navy, bg = PAL.white }) {
  const topBar = 0.28;
  const imgW = w - 0.12;
  const imgH = +(imgW * 0.625).toFixed(3); // Exact 1440x900 ratio
  const totalH = topBar + imgH + 0.08;
  addCard(slide, { x, y, w, h: totalH, fill: bg, border, borderW: 1.3, radius: 0.12 });
  slide.addText(label, {
    x: x + 0.1, y: y + 0.03, w: w - 0.2, h: topBar - 0.02,
    isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontSize: 9.8, bold: true, color: PAL.navy,
  });
  slide.addImage({ data: shotImg(shotName), x: x + 0.06, y: y + topBar + 0.02, w: imgW, h: imgH });
  return totalH;
}

function addCard(slide, { x, y, w, h, fill = PAL.white, border = PAL.navy, borderW = 1.2, radius = 0.12 }) {
  slide.addShape("roundRect", {
    x, y, w, h,
    fill: { color: fill },
    line: border ? { color: border, width: borderW } : { type: "none" },
    rectRadius: radius,
  });
}

/** Mixed black/red text helper matching original deck's inline red highlights */
function runsFrom(parts, baseSize = 11.5, baseColor = PAL.ink, align = "left") {
  return parts.map(([text, opts]) => ({
    text,
    options: {
      fontFace: THEME.bodyFontFace,
      fontSize: opts?.size ?? baseSize,
      color: opts?.red ? PAL.red : opts?.navy ? PAL.navy : opts?.color ?? baseColor,
      bold: opts?.bold ?? (opts?.red || opts?.navy ? true : false),
      breakLine: opts?.breakLine ?? false,
      align,
    },
  }));
}

function addHeader(slide, title) {
  // Top-left purple oval "Lekha.ai"
  slide.addShape("ellipse", {
    x: 0.35, y: 0.24, w: 1.72, h: 0.68,
    fill: { color: PAL.white },
    line: { color: PAL.purple, width: 1.75 },
  });
  slide.addText("Lekha.ai", {
    x: 0.35, y: 0.24, w: 1.72, h: 0.68,
    isTextBox: true, margin: 0,
    align: "center", valign: "middle",
    fontFace: THEME.bodyFontFace, fontSize: 13.5, bold: true, color: PAL.muted,
  });

  // Top-center clean dark title
  slide.addText(title, {
    x: 2.2, y: 0.22, w: 9.0, h: 0.72,
    isTextBox: true, margin: 0,
    align: "center", valign: "middle",
    fontFace: THEME.bodyFontFace, fontSize: 22, bold: true, color: PAL.ink,
  });

  // Top-right stacked hackathon badge
  slide.addText(
    [
      { text: "TECH4BHARAT", options: { fontSize: 11.5, bold: true, color: PAL.navy, breakLine: true } },
      { text: "GAVS HACKATHON", options: { fontSize: 10.5, bold: true, color: PAL.orange } },
    ],
    { x: 11.35, y: 0.26, w: 1.65, h: 0.64, isTextBox: true, margin: 0, align: "right", valign: "middle", fontFace: THEME.bodyFontFace }
  );
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333" x 7.5"
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.subject = "Tech4Bharat GAVS Hackathon 2026 - Problem 3.1";
  pres.title = "Lekha.ai — Small-Business Compliance & Tax Clerk";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

  const footerObjs = [
    { rect: { x: 0, y: 7.0, w: 13.333, h: 0.5, fill: { color: PAL.footerBlue }, line: { type: "none" } } },
    {
      text: {
        text: "Tech4Bharat GAVS Hackathon 2026 · Problem 3.1 · Lekha.ai",
        options: { x: 2.0, y: 7.08, w: 9.333, h: 0.34, align: "center", valign: "middle", fontFace: THEME.bodyFontFace, fontSize: 11, color: PAL.white, margin: 0 },
      },
    },
  ];

  pres.defineSlideMaster({
    title: "COVER_WHITE",
    background: { color: PAL.white },
    objects: footerObjs,
    slideNumber: { x: 12.2, y: 7.06, w: 0.7, h: 0.36, fontFace: THEME.bodyFontFace, fontSize: 11, color: PAL.white, align: "right" },
  });

  pres.defineSlideMaster({
    title: "CONTENT_WHITE",
    background: { color: PAL.white },
    objects: footerObjs,
    slideNumber: { x: 12.2, y: 7.06, w: 0.7, h: 0.36, fontFace: THEME.bodyFontFace, fontSize: 11, color: PAL.white, align: "right" },
  });

  // =========================================================================
  // SLIDE 1 — COVER (Matches original Slide 1: Navy serif header + metadata + hex cluster)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "COVER_WHITE" });
    s.addNotes(
      "Introduce Lekha.ai (Problem Statement 3.1, Theme 03 MSME Finance & Compliance, Team wrapchiktech, Reg ID 6adc947bd16afa53d622cf0b). Emphasize our expanded goal: overall MSME compliance & reminders beyond GST, forwarded Compliance Inbox, pricing, and full manual control."
    );

    s.addText("TECH4BHARAT GAVS HACKATHON", {
      x: 0.6, y: 0.28, w: 12.133, h: 0.65,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontFace: THEME.headFontFace, fontSize: 32, bold: true, color: PAL.navy,
    });

    const meta = [
      ["Problem Statement ID – ", "3.1", false],
      ["Problem Statement Title – ", "Micro enterprises lose time and profit to compliance paperwork (Agentic AI)", false],
      ["Theme – ", "03 · MSME Finance & Compliance", false],
      ["PS Category – ", "Agentic AI", false],
      ["Project Name – ", "Lekha.ai", false],
      ["Reg. ID – ", "6adc947bd16afa53d622cf0b", true],
      ["Team Name – ", "wrapchiktech", false],
    ];
    let my = 1.24;
    for (const [k, v, mono] of meta) {
      const twoLines = v.length > 48;
      s.addText(
        [
          { text: k, options: { bold: true, color: PAL.ink, fontSize: 15.5 } },
          { text: v, options: { bold: true, color: PAL.navy, fontSize: mono ? 14.5 : 15.5, fontFace: mono ? "Courier New" : THEME.bodyFontFace } },
        ],
        { x: 0.72, y: my, w: 6.45, h: twoLines ? 0.62 : 0.36, isTextBox: true, margin: 0, valign: "top" }
      );
      my += twoLines ? 0.72 : 0.48;
    }

    // Cream amber-bordered callout box
    addCard(s, { x: 0.68, y: 5.52, w: 6.42, h: 1.16, fill: PAL.creamFill, border: PAL.orange, borderW: 1.5, radius: 0.16 });
    s.addText(
      [
        { text: "Send any bill or tax mail. Lekha prepares — you approve.\n", options: { bold: true, fontSize: 13.8, color: PAL.ink, breakLine: true } },
        { text: "Tracks GST, ITR, TDS, PF/ESI, FSSAI & licences, reads hi@lekhaai.xyz mail, protects tax credit, and lets owners edit or PIN-approve every step.", options: { fontSize: 11.4, color: PAL.ink2 } },
      ],
      { x: 0.86, y: 5.6, w: 6.06, h: 1.0, isTextBox: true, margin: 0, valign: "middle" }
    );

    // Right column: Hexagon honeycomb cluster (center navy hex + 6 pastel hexes with radial spokes)
    const cx = 10.18, cy = 3.86;
    const hw = 1.62, hh = 1.42;
    const outer = [
      { label: "Compliance\nCalendar", icon: "LuCalendarCheck", fill: PAL.blueFill, x: cx, y: cy - 1.92 },
      { label: "Compliance\nInbox", icon: "LuMail", fill: PAL.mintFill, x: cx + 1.88, y: cy - 1.02 },
      { label: "Credit Guard", icon: "LuShieldCheck", fill: PAL.peachFill, x: cx + 1.88, y: cy + 1.02 },
      { label: "Truck Shield", icon: "LuTruck", fill: PAL.lavFill, x: cx, y: cy + 1.92 },
      { label: "GST Returns", icon: "LuFileSpreadsheet", fill: PAL.creamFill, x: cx - 1.88, y: cy + 1.02 },
      { label: "Rules & Notices", icon: "LuBookOpenCheck", fill: PAL.roseFill, x: cx - 1.88, y: cy - 1.02 },
    ];
    // Thin connector lines from center to outer hex centers
    for (const h of outer) {
      const lx = Math.min(cx, h.x), ly = Math.min(cy, h.y);
      const lw = Math.abs(h.x - cx), lh = Math.abs(h.y - cy);
      if (lw === 0) {
        s.addShape("line", { x: cx, y: ly, w: 0, h: lh, line: { color: PAL.greyBorder, width: 1.25 } });
      } else {
        s.addShape("line", { x: lx, y: ly, w: lw, h: lh, flipV: h.y < cy ? true : false, flipH: h.x < cx ? true : false, line: { color: PAL.greyBorder, width: 1.25 } });
      }
    }
    // Center deep-navy hexagon
    const cw = 2.08, ch = 1.86;
    s.addShape("hexagon", {
      x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch,
      fill: { color: PAL.navy },
      line: { color: PAL.navy, width: 1.5 },
    });
    s.addText(
      [
        { text: "Lekha.ai\n", options: { bold: true, fontSize: 20, color: PAL.white, breakLine: true } },
        { text: "AI clerk for overall\nMSME compliance &\ntax paperwork", options: { fontSize: 11.2, color: PAL.blueFill } },
      ],
      { x: cx - cw / 2 + 0.16, y: cy - 0.62, w: cw - 0.32, h: 1.24, isTextBox: true, margin: 0, align: "center", valign: "middle" }
    );
    // 6 surrounding pastel hexagons
    for (const h of outer) {
      const hx = h.x - hw / 2, hy = h.y - hh / 2;
      s.addShape("hexagon", {
        x: hx, y: hy, w: hw, h: hh,
        fill: { color: h.fill },
        line: { color: PAL.navy, width: 1.4 },
      });
      s.addImage({ data: await iconImg(h.icon, PAL.navy), x: h.x - 0.19, y: hy + 0.2, w: 0.38, h: 0.38 });
      s.addText(h.label, {
        x: hx + 0.12, y: hy + 0.66, w: hw - 0.24, h: 0.56,
        isTextBox: true, margin: 0, align: "center", valign: "top",
        fontFace: THEME.bodyFontFace, fontSize: 11.2, bold: true, color: PAL.navy,
      });
    }
  }

  // =========================================================================
  // SLIDE 2 — THE PROBLEM (Matches original Slide 2 1:1 with expanded scope)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Small businesses juggle 8+ compliance areas beyond GST (Advance Tax/ITR, TDS Forms 138/140, PF/ESI, PT, Labour Codes, FSSAI Form D1, ROC/LLP, trade licences), losing time and facing daily compounding penalties."
    );
    addHeader(s, "The Problem: Small businesses lose time and money on compliance");

    s.addText("Three things you need to know", { x: 0.48, y: 1.12, w: 4.1, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: PAL.navy });
    s.addText("What goes wrong every month", { x: 4.86, y: 1.12, w: 7.9, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: PAL.navy });

    const leftBoxes = [
      {
        fill: PAL.blueFill, border: PAL.navy, y: 1.54, h: 1.24,
        parts: [
          ["Overall compliance", { red: true }],
          [" covers GST, Income Tax, TDS (Forms 138/140), PF & ESI, PT, FSSAI Form D1, ROC/LLP & local licences — often compounding at ₹100–200/day if late."],
        ],
      },
      {
        fill: PAL.mintFill, border: PAL.emerald, y: 2.9, h: 1.24,
        parts: [
          ["Input tax credit", { red: true }],
          [" is the GST already paid on purchases. You subtract it from tax owed — so losing it under 2B/IMS rules means paying the same tax twice."],
        ],
      },
      {
        fill: PAL.peachFill, border: PAL.orange, y: 4.26, h: 1.24,
        parts: [
          ["E-way bills & renewals", { red: true }],
          [" must move with goods above ₹50,000 and licences must renew on time — missing Part-B or expiry triggers 200% GST s.129 or ₹5,000+ penalties."],
        ],
      },
    ];
    for (const b of leftBoxes) {
      addCard(s, { x: 0.48, y: b.y, w: 4.16, h: b.h, fill: b.fill, border: b.border, borderW: 1.2, radius: 0.14 });
      s.addText(runsFrom(b.parts, 12.2, PAL.ink), { x: 0.66, y: b.y + 0.1, w: 3.8, h: b.h - 0.2, isTextBox: true, margin: 0, valign: "middle" });
    }

    const wrongs = [
      {
        x: 4.86, y: 1.54, fill: PAL.roseFill, icon: "LuReceipt", title: "Bills & tax emails buried",
        parts: [
          ["Crumpled bills sit in a bag or "], ["WhatsApp chat", { red: true }], [" and TRACES/EPFO alerts stay unread until "], ["mistakes cost money.", { red: true }],
        ],
      },
      {
        x: 8.92, y: 1.54, fill: PAL.creamFill, icon: "LuTriangleAlert", title: "Supplier defaults hurt buyers",
        parts: [
          ["If a supplier files late or skips an invoice, buyers lose "], ["input tax credit", { red: true }], [" — and "], ["nobody warns the buyer.", { red: true }],
        ],
      },
      {
        x: 4.86, y: 3.16, fill: PAL.peachFill, icon: "LuTruck", title: "Trucks held on highways",
        parts: [
          ["Missing "], ["Part-B vehicle numbers", { red: true }], [" or 180-day challans let officials "], ["detain goods (200% fine).", { red: true }],
        ],
      },
      {
        x: 8.92, y: 3.16, fill: PAL.blueFill, icon: "LuRefreshCw", title: "2025–26 rule & tax shifts",
        parts: [
          ["GSTR-2B/IMS hard-locks, "], ["Income-tax Act 2025", { red: true }], [", 4 Labour Codes & FSSAI D1 keep small teams guessing."],
        ],
      },
    ];
    for (const w of wrongs) {
      addCard(s, { x: w.x, y: w.y, w: 3.88, h: 1.48, fill: w.fill, border: PAL.navy, borderW: 1.1, radius: 0.14 });
      s.addImage({ data: await iconImg(w.icon, PAL.navy), x: w.x + 0.18, y: w.y + 0.16, w: 0.34, h: 0.34 });
      s.addText(w.title, { x: w.x + 0.62, y: w.y + 0.16, w: 3.12, h: 0.34, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: PAL.navy, valign: "middle" });
      s.addText(runsFrom(w.parts, 11.8, PAL.ink), { x: w.x + 0.18, y: w.y + 0.56, w: 3.52, h: 0.82, isTextBox: true, margin: 0, valign: "top" });
    }

    // Lavender wide alert banner
    addCard(s, { x: 4.86, y: 4.78, w: 7.94, h: 0.72, fill: PAL.lavFill, border: PAL.purple, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Notices & late fees arrive first. ", { red: true }],
        ["GST mismatch notices (~"], ["2,00,000/yr", { bold: true }], [" reported), FSSAI/ROC late fees & missed renewals hit owners before any warning."],
      ], 12.2, PAL.ink),
      { x: 5.04, y: 4.86, w: 7.58, h: 0.56, isTextBox: true, margin: 0, valign: "middle" }
    );

    // Bottom 3 grey metric cards
    const stats = [
      { v: "15–20 hours", l: "An owner spends this long on compliance paperwork every month." },
      { v: "₹1,500–3,000", l: "Fee paid per return plus ₹100–₹200/day on missed deadlines." },
      { v: "8–12%", l: "Of a small enterprise's yearly profit lost to preventable compliance gaps." },
    ];
    for (let i = 0; i < stats.length; i++) {
      const sx = 0.48 + i * 4.2;
      addCard(s, { x: sx, y: 5.74, w: 4.02, h: 1.0, fill: PAL.greyFill, border: PAL.greyBorder, borderW: 1.2, radius: 0.14 });
      s.addText(stats[i].v, { x: sx + 0.18, y: 5.82, w: 1.55, h: 0.84, isTextBox: true, margin: 0, fontSize: 19, bold: true, color: PAL.red, valign: "middle" });
      s.addText(stats[i].l, { x: sx + 1.78, y: 5.84, w: 2.1, h: 0.8, isTextBox: true, margin: 0, fontSize: 11.2, bold: true, color: PAL.ink, valign: "middle" });
    }
  }

  // =========================================================================
  // SLIDE 3 — OUR SOLUTION (Matches original Slide 3: 5 flow cards + 3 pillars + bottom strip)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Walk through the 5-step human-in-the-loop workflow: owner sends bills or forwards mail, AI reads and clarifies without guessing, checks rules/credit/deadlines, prepares drafts/reminders, and owner stays in manual control with inline edit & 4-digit PIN."
    );
    addHeader(s, "Our solution: an AI clerk that prepares work & asks you to approve");

    s.addText("The owner sends bills or forwards tax mail. Lekha.ai prepares — while you keep manual control.", {
      x: 0.48, y: 1.04, w: 12.3, h: 0.32, isTextBox: true, margin: 0, fontSize: 14.5, bold: true, color: PAL.red,
    });

    const steps = [
      { n: "1", t: "Send", icon: "LuCamera", fill: PAL.blueFill, parts: [["Owner sends a "], ["photo, PDF, voice note or email.", { red: true }], [" No forms to fill."]] },
      { n: "2", t: "Read & Ask", icon: "LuScanSearch", fill: PAL.mintFill, parts: [["Dual-pass OCR extracts fields. Asks "], ["Yes or Fix", { bold: true }], [" — never guesses."]] },
      { n: "3", t: "Track & Check", icon: "LuShieldCheck", fill: PAL.creamFill, parts: [["Syncs 8+ legal calendars, checks "], ["2B credit, e-way", { red: true }], [" & 48 rules."]] },
      { n: "4", t: "Prepare", icon: "LuFileText", fill: PAL.peachFill, parts: [["Builds GSTR-1/3B, notice drafts & "], ["D-7/D-1 reminders.", { red: true }]] },
      { n: "5", t: "Manual OK", icon: "LuUserCheck", fill: PAL.lavFill, parts: [["Owner "], ["edits inline", { red: true }], [" or taps Approve with PIN. Zero auto-filing."]] },
    ];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i], sx = 0.48 + i * 2.52;
      if (i < steps.length - 1) {
        s.addShape("line", { x: sx + 2.34, y: 2.34, w: 0.18, h: 0, line: { color: PAL.greyBorder, width: 1.5 } });
      }
      addCard(s, { x: sx, y: 1.44, w: 2.34, h: 1.82, fill: st.fill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
      s.addShape("ellipse", { x: sx + 0.12, y: 1.54, w: 0.34, h: 0.34, fill: { color: PAL.navy }, line: { type: "none" } });
      s.addText(st.n, { x: sx + 0.12, y: 1.54, w: 0.34, h: 0.34, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 11, bold: true, color: PAL.white });
      s.addImage({ data: await iconImg(st.icon, PAL.navy), x: sx + 1.0, y: 1.54, w: 0.42, h: 0.42 });
      s.addText(st.t, { x: sx + 0.12, y: 2.02, w: 2.1, h: 0.28, isTextBox: true, margin: 0, align: "center", fontSize: 13.5, bold: true, color: PAL.navy });
      s.addText(runsFrom(st.parts, 11.2, PAL.ink, "center"), { x: sx + 0.12, y: 2.32, w: 2.1, h: 0.86, isTextBox: true, margin: 0, valign: "top" });
    }

    const pillars = [
      {
        fill: PAL.mintFill, icon: "LuCalendarCheck", title: "Overall Compliance & Credit Guard",
        parts: [
          ["6 onboarding questions set your legal calendar across GST, IT/TDS, PF/ESI, FSSAI & licences. Forwarded "],
          ["hi@lekhaai.xyz", { red: true }],
          [" mail auto-closes done items, while Credit Guard checks purchases vs uploaded 2B and drafts supplier reminders."],
        ],
      },
      {
        fill: PAL.peachFill, icon: "LuTruck", title: "Consignment Shield & Smart Rules",
        parts: [
          ["Checks each sale before dispatch, enforces "],
          ["180-day challan", { red: true }],
          [" & Part-B rules via driver links, and answers "],
          ["FSSAI / trade / tax Qs", { red: true }],
          [" from 48 dated laws (routing tax to CA, licences to official portals)."],
        ],
      },
      {
        fill: PAL.lavFill, icon: "LuSlidersHorizontal", title: "Prepare, Edit Manually, Approve",
        parts: [
          ["Draft GST returns & Tally/Scrutiny ZIPs are built by deterministic code. Owners keep "],
          ["full manual control", { red: true }],
          [" — edit bill fields inline, add custom reminders, pause alerts, and "],
          ["PIN-approve", { red: true }],
          [" every filing (mock portal clearly labelled SIMULATED)."],
        ],
      },
    ];
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i], px = 0.48 + i * 4.2;
      addCard(s, { x: px, y: 3.46, w: 4.02, h: 2.32, fill: p.fill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
      s.addImage({ data: await iconImg(p.icon, PAL.navy), x: px + 0.18, y: 3.62, w: 0.36, h: 0.36 });
      s.addText(p.title, { x: px + 0.64, y: 3.62, w: 3.24, h: 0.36, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: PAL.navy, valign: "middle" });
      s.addText(runsFrom(p.parts, 11.6, PAL.ink), { x: px + 0.18, y: 4.06, w: 3.66, h: 1.62, isTextBox: true, margin: 0, valign: "top" });
    }

    // Bottom channels strip
    addCard(s, { x: 0.48, y: 5.98, w: 12.36, h: 0.78, fill: PAL.greyFill, border: PAL.greyBorder, borderW: 1.2, radius: 0.14 });
    s.addImage({ data: await iconImg("LuMessageCircle", PAL.emerald), x: 0.7, y: 6.18, w: 0.38, h: 0.38 });
    s.addImage({ data: await iconImg("LuSend", PAL.footerBlue), x: 1.18, y: 6.18, w: 0.38, h: 0.38 });
    s.addImage({ data: await iconImg("LuGlobe", PAL.navy), x: 1.66, y: 6.18, w: 0.38, h: 0.38 });
    s.addText(
      runsFrom([
        ["Works where owners already are: ", { red: true }],
        ["Telegram (live today), WhatsApp Cloud API (built, awaiting Meta), and a Next.js web app + CA console synced to one Postgres database."],
      ], 12.8, PAL.ink),
      { x: 2.22, y: 6.08, w: 10.42, h: 0.58, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 4 — ARCHITECTURE (Matches original Slide 4: top pills + 5 bands + diamond + right rail)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Updated technical architecture preserving our exact layered model: 10 specialized Lyzr agents (adding Compliance Inbox & Intake/Verifier/Notice), Sarvam AI voice, QStash cron + IMAP mail poller, Postgres + pgvector + 48 dated laws, and simulated Mock GST Portal."
    );
    addHeader(s, "How it works: the Lekha.ai architecture");

    // 5 Top summary cream pills
    const topPills = ["10 AI agents", "4 data stores", "3 channels", "1 manual PIN gate", "0 forms to fill"];
    for (let i = 0; i < topPills.length; i++) {
      const tx = 0.48 + i * 2.52;
      addCard(s, { x: tx, y: 1.06, w: 2.34, h: 0.46, fill: PAL.creamFill, border: PAL.orange, borderW: 1.25, radius: 0.14 });
      s.addText(topPills[i], { x: tx, y: 1.06, w: 2.34, h: 0.46, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 13.5, bold: true, color: PAL.red });
    }

    // 5 Horizontal Stacked Bands on Left (w = 9.05")
    const bands = [
      { y: 1.68, h: 0.88, bg: PAL.blueFill, border: PAL.navy, tagColor: PAL.navy, tag: "USERS", sub: "who talks to it" },
      { y: 2.7, h: 0.88, bg: PAL.mintFill, border: PAL.emerald, tagColor: PAL.emerald, tag: "CHANNELS", sub: "one account, same DB" },
      { y: 3.72, h: 0.92, bg: PAL.lavFill, border: PAL.plum, tagColor: PAL.plum, tag: "CORE", sub: "Next.js 16 + Mail + Cron" },
      { y: 4.78, h: 1.02, bg: PAL.peachFill, border: PAL.rust, tagColor: PAL.rust, tag: "AI AGENTS", sub: "10 Lyzr + Fallback" },
      { y: 5.94, h: 0.88, bg: PAL.creamFill, border: PAL.olive, tagColor: PAL.olive, tag: "DATA", sub: "deterministic + vectors" },
    ];
    for (const b of bands) {
      addCard(s, { x: 0.48, y: b.y, w: 9.02, h: b.h, fill: b.bg, border: b.border, borderW: 1.2, radius: 0.12 });
      addCard(s, { x: 0.48, y: b.y, w: 1.68, h: b.h, fill: b.tagColor, border: null, radius: 0.12 });
      s.addText(
        [
          { text: b.tag + "\n", options: { bold: true, fontSize: 11.5, color: PAL.white, breakLine: true } },
          { text: b.sub, options: { fontSize: 9.5, color: PAL.white } },
        ],
        { x: 0.56, y: b.y + 0.06, w: 1.52, h: b.h - 0.12, isTextBox: true, margin: 0, align: "center", valign: "middle" }
      );
    }

    // USERS boxes
    const uList = [
      ["Owner", "LuUser"], ["Transporter", "LuTruck"], ["Accountant", "LuCalculator"], ["Supplier", "LuFactory"], ["JanAI Café", "LuStore"],
    ];
    for (let i = 0; i < uList.length; i++) {
      const ux = 2.28 + i * 1.42;
      addCard(s, { x: ux, y: 1.79, w: 1.32, h: 0.66, fill: PAL.white, border: PAL.navy, borderW: 1, radius: 0.1 });
      s.addImage({ data: await iconImg(uList[i][1], PAL.navy), x: ux + 0.1, y: 1.97, w: 0.28, h: 0.28 });
      s.addText(uList[i][0], { x: ux + 0.4, y: 1.84, w: 0.86, h: 0.56, isTextBox: true, margin: 0, fontSize: 10.5, bold: true, color: PAL.navy, valign: "middle" });
    }

    // CHANNELS boxes
    const chList = [
      ["WhatsApp", "Cloud API (awaiting Meta)"],
      ["Telegram", "Bot API (grammY · live)"],
      ["Web & CA Console", "Next.js 16 on Vercel"],
    ];
    for (let i = 0; i < chList.length; i++) {
      const cx = 2.28 + i * 2.38;
      addCard(s, { x: cx, y: 2.8, w: 2.26, h: 0.68, fill: PAL.white, border: PAL.emerald, borderW: 1, radius: 0.1 });
      s.addText(
        [
          { text: chList[i][0] + "\n", options: { bold: true, fontSize: 11, color: PAL.emerald, breakLine: true } },
          { text: chList[i][1], options: { fontSize: 9.8, color: PAL.ink2 } },
        ],
        { x: cx + 0.08, y: 2.84, w: 2.1, h: 0.6, isTextBox: true, margin: 0, align: "center", valign: "middle" }
      );
    }

    // CORE boxes
    const coList = [
      ["Unified Engine", "Bills, returns & edits"],
      ["QStash Cron", "Reminders & portal retries"],
      ["IMAP Poller", "hi@lekhaai.xyz inbox"],
      ["Audit Log", "Append-only PIN trail"],
    ];
    for (let i = 0; i < coList.length; i++) {
      const cx = 2.28 + i * 1.78;
      addCard(s, { x: cx, y: 3.83, w: 1.68, h: 0.7, fill: PAL.white, border: PAL.plum, borderW: 1, radius: 0.1 });
      s.addText(
        [
          { text: coList[i][0] + "\n", options: { bold: true, fontSize: 10.5, color: PAL.plum, breakLine: true } },
          { text: coList[i][1], options: { fontSize: 9.2, color: PAL.ink2 } },
        ],
        { x: cx + 0.06, y: 3.86, w: 1.56, h: 0.64, isTextBox: true, margin: 0, align: "center", valign: "middle" }
      );
    }

    // 10 AI AGENTS (2 rows of 5 compact pills inside AGENTS band) + Person Approves diamond
    const agNames = ["Router", "Reader", "Verifier", "Intake", "Credit", "Truck", "Return", "Rules (48)", "Notice", "Inbox"];
    for (let i = 0; i < agNames.length; i++) {
      const col = i % 5, row = Math.floor(i / 5);
      const ax = 2.26 + col * 1.15, ay = 4.86 + row * 0.44;
      addCard(s, { x: ax, y: ay, w: 1.09, h: 0.39, fill: PAL.white, border: PAL.rust, borderW: 1, radius: 0.08 });
      s.addText(agNames[i], { x: ax + 0.03, y: ay, w: 1.03, h: 0.39, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 9.5, bold: true, color: PAL.rust });
    }
    // Signature yellow-bordered diamond: "Person approves"
    s.addShape("diamond", { x: 8.06, y: 4.83, w: 1.32, h: 0.92, fill: { color: PAL.creamFill }, line: { color: PAL.orange, width: 1.4 } });
    s.addText("Person\napproves", { x: 8.12, y: 4.94, w: 1.2, h: 0.7, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 9.8, bold: true, color: PAL.ink });

    // DATA boxes
    const daList = [
      ["Supabase Postgres", "Exact ledger & tasks"],
      ["pgvector + Embed", "Bill & rule search"],
      ["48 Legal Rules", "Dated GST & FSSAI"],
      ["File Storage", "Bills, PDFs & Tally ZIP"],
    ];
    for (let i = 0; i < daList.length; i++) {
      const dx = 2.28 + i * 1.78;
      addCard(s, { x: dx, y: 6.04, w: 1.68, h: 0.68, fill: PAL.white, border: PAL.olive, borderW: 1, radius: 0.1 });
      s.addText(
        [
          { text: daList[i][0] + "\n", options: { bold: true, fontSize: 10.2, color: PAL.olive, breakLine: true } },
          { text: daList[i][1], options: { fontSize: 9.2, color: PAL.ink2 } },
        ],
        { x: dx + 0.06, y: 6.07, w: 1.56, h: 0.62, isTextBox: true, margin: 0, align: "center", valign: "middle" }
      );
    }

    // Right rail 3 boxes matching original Slide 4
    addCard(s, { x: 9.68, y: 1.68, w: 3.18, h: 1.44, fill: PAL.roseFill, border: PAL.red, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Voice & language\n", { red: true, size: 13.5, breakLine: true }],
        ["Sarvam AI Saaras v4 & Bulbul v4", { bold: true }],
        [" transcribe EN, HI, KN & mixed speech and speak answers + Story Mode."],
      ], 11.2, PAL.ink),
      { x: 9.84, y: 1.76, w: 2.86, h: 1.28, isTextBox: true, margin: 0, valign: "middle" }
    );

    addCard(s, { x: 9.68, y: 3.28, w: 3.18, h: 2.38, fill: PAL.blueFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Mock GST portal\n", { navy: true, size: 13.5, breakLine: true }],
        ["SIMULATED AND LABELLED\n", { red: true, size: 10.8, breakLine: true }],
        ["• One swappable src/portal/\n", { breakLine: true }],
        ["• Supplier filings feed\n", { breakLine: true }],
        ["• E-way bill service & ARN\n", { breakLine: true }],
        ["• Portal-down auto retry"],
      ], 11.2, PAL.ink),
      { x: 9.84, y: 3.38, w: 2.86, h: 2.18, isTextBox: true, margin: 0, valign: "middle" }
    );

    addCard(s, { x: 9.68, y: 5.8, w: 3.18, h: 1.02, fill: PAL.mintFill, border: PAL.emerald, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Quality checks\n", { color: PAL.emerald, bold: true, size: 13, breakLine: true }],
        ["Dual-pass bill OCR, Promptfoo evals & zero invented GSTR-2B (ADR-0001/02)."],
      ], 10.8, PAL.ink),
      { x: 9.84, y: 5.88, w: 2.86, h: 0.86, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 5 — OVERALL COMPLIANCE & COMPLIANCE INBOX (Pastel + Real UI Shots)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Show both key capabilities of Compliance Beyond GST with real app screenshots: 6 onboarding questions produce an urgent weekly view with color-coded law badges & custom reminders, while forwarding regulator mail to hi@lekhaai.xyz auto-closes done obligations."
    );
    addHeader(s, "Beyond GST: Overall Compliance Calendar & Forwarded Mail Inbox");

    // Left concise pastel callouts + real /app/compliance screenshot below
    addCard(s, { x: 0.48, y: 1.12, w: 6.02, h: 1.66, fill: PAL.blueFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText("1. Your Tailored Legal Calendar + Manual Controls", { x: 0.66, y: 1.22, w: 5.66, h: 0.3, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: PAL.navy });
    s.addText(
      runsFrom([
        ["• 6 plain questions set exact GST, IT Act 2025, TDS, PF/ESI, "], ["FSSAI D1, ROC & IEC dates.\n", { red: true, breakLine: true }],
        ["• Color-coded tags ("], ["GST · TDS/IT · PF/Labour · FSSAI · Custom", { navy: true }], [") highlight weekly dues.\n", { breakLine: true }],
        ["• Add custom tasks, reschedule dates, edit bills inline, or "], ["pause reminders anytime.", { red: true }],
      ], 10.8, PAL.ink),
      { x: 0.66, y: 1.54, w: 5.66, h: 1.16, isTextBox: true, margin: 0, valign: "top" }
    );
    addFramedShot(s, { x: 0.48, y: 2.9, w: 6.02, shotName: "owner_compliance", label: "Live Screen: /app/compliance — Weekly Urgent Panel & Domain Badges", border: PAL.navy, bg: PAL.blueFill });

    // Right concise pastel callouts + real /app/compliance/inbox screenshot below
    addCard(s, { x: 6.82, y: 1.12, w: 6.02, h: 1.66, fill: PAL.creamFill, border: PAL.orange, borderW: 1.2, radius: 0.14 });
    s.addText("2. Compliance Inbox (hi@lekhaai.xyz)", { x: 7.0, y: 1.22, w: 5.66, h: 0.3, isTextBox: true, margin: 0, fontSize: 13.5, bold: true, color: PAL.navy });
    s.addText(
      runsFrom([
        ["• Forward TRACES, EPFO, ESIC, FSSAI & KSPCB mail -> "], ["Inbox agent reads & acts.\n", { red: true, breakLine: true }],
        ["• Automatically closes matching open items as "], ["Done via mail", { navy: true }], [" or adds urgent deadlines.\n", { breakLine: true }],
        ["• "], ["Zero OTPs stored", { red: true }], [" & promo mails deleted immediately after classification."],
      ], 10.8, PAL.ink),
      { x: 7.0, y: 1.54, w: 5.66, h: 1.16, isTextBox: true, margin: 0, valign: "top" }
    );
    addFramedShot(s, { x: 6.82, y: 2.9, w: 6.02, shotName: "owner_inbox", label: "Live Screen: /app/compliance/inbox — Automated Email Triage Desk", border: PAL.orange, bg: PAL.creamFill });
  }

  // =========================================================================
  // SLIDE 6 — TRUST, CONTROL & REAL BHARAT UX (Matches original Slide 5 1:1)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Show how Lekha earns owner and accountant trust: smart domain routing (FSSAI/licensing answers from 48 laws or FoSCoS/NSWS, never telling owners to ask their accountant), full manual overrides on web/chat, Sarvam voice UX, and PIN-gated JanAI Café mode."
    );
    addHeader(s, "Why you can trust it, and why it works for real users in Bharat");

    s.addText("Honest AI + Full Manual Control", { x: 0.48, y: 1.08, w: 6.0, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: PAL.navy });
    s.addText("Built for the real conditions of Bharat", { x: 6.8, y: 1.08, w: 6.0, h: 0.34, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: PAL.navy });

    const leftTrust = [
      { fill: PAL.blueFill, icon: "LuRoute", parts: [["Plans.", { navy: true }], [" One bill or email triggers checks across "], ["credit, e-way, compliance & return.", { red: true }]] },
      { fill: PAL.mintFill, icon: "LuGitBranch", parts: [["Smart domain routing.", { navy: true }], [" Tax Qs escalate to your "], ["Accountant", { red: true }], ["; FSSAI & trade licences link straight to "], ["FoSCoS / NSWS", { red: true }], [" (never 'ask CA')."]] },
      { fill: PAL.creamFill, icon: "LuPencilLine", parts: [["Direct manual overrides.", { navy: true }], [" Edit bill fields inline, add custom tasks, reschedule dates or "], ["pause reminders anytime.", { red: true }]] },
      { fill: PAL.peachFill, icon: "LuRotateCw", parts: [["Remembers & recovers.", { navy: true }], [" Per-business ledger; retries failed sends and "], ["re-queues portal outages.", { red: true }]] },
      { fill: PAL.lavFill, icon: "LuUserCheck", parts: [["Asks first (PIN gate).", { navy: true }], [" A human approves every "], ["supplier message, s.17(5) override & return.", { red: true }]] },
    ];
    for (let i = 0; i < leftTrust.length; i++) {
      const r = leftTrust[i], ry = 1.5 + i * 0.88;
      addCard(s, { x: 0.48, y: ry, w: 6.0, h: 0.78, fill: r.fill, border: PAL.navy, borderW: 1.1, radius: 0.16 });
      s.addShape("ellipse", { x: 0.64, y: ry + 0.14, w: 0.5, h: 0.5, fill: { color: PAL.navy }, line: { type: "none" } });
      s.addImage({ data: await iconImg(r.icon, PAL.white), x: 0.74, y: ry + 0.24, w: 0.3, h: 0.3 });
      s.addText(runsFrom(r.parts, 11.4, PAL.ink), { x: 1.28, y: ry + 0.08, w: 5.06, h: 0.62, isTextBox: true, margin: 0, valign: "middle" });
    }

    const bharat = [
      { icon: "LuLanguages", parts: [["Own language.", { navy: true }], [" Speak or write EN, हिन्दी, ಕನ್ನಡ or mixed Hinglish/Kanglish; replies match your script."]] },
      { icon: "LuMic", parts: [["Low literacy.", { navy: true }], [" "], ["Sarvam AI voice notes in & out", { red: true }], [", clear tap buttons & plain words — zero jargon."]] },
      { icon: "LuSmartphone", parts: [["Cheap phones.", { navy: true }], [" Runs inside "], ["Telegram or WhatsApp", { red: true }], [", so there is zero app to install."]] },
      { icon: "LuWifi", parts: [["Weak network.", { navy: true }], [" Messages queue & retry cleanly; JanAI web drafts work across dropped connections."]] },
      { icon: "LuStore", parts: [["Assisted path.", { navy: true }], [" At a "], ["JanAI Café", { red: true }], [", an operator captures bills with spoken consent & Café PIN (2468)."]] },
      { icon: "LuLock", parts: [["Consent & labels.", { navy: true }], [" Export or erase data anytime; "], ["every mock system is clearly labelled SIMULATED.", { red: true }]] },
    ];
    for (let i = 0; i < bharat.length; i++) {
      const r = bharat[i], ry = 1.5 + i * 0.73;
      addCard(s, { x: 6.8, y: ry, w: 6.02, h: 0.64, fill: PAL.roseFill, border: PAL.navy, borderW: 1.0, radius: 0.14 });
      s.addImage({ data: await iconImg(r.icon, PAL.navy), x: 6.96, y: ry + 0.14, w: 0.36, h: 0.36 });
      s.addText(runsFrom(r.parts, 11, PAL.ink), { x: 7.44, y: ry + 0.06, w: 5.26, h: 0.52, isTextBox: true, margin: 0, valign: "middle" });
    }

    // Bottom full-width measurement strip matching original Slide 5
    addCard(s, { x: 0.48, y: 6.02, w: 12.34, h: 0.8, fill: PAL.greyFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["How we measure & verify Lekha: ", { red: true, size: 12.5 }],
        ["Verified offline & online across 50 sample bills, 40 rule & compliance questions (48 seeded laws), 10 notice math clocks, one 20-bill gauntlet with 6 planted mistakes, 113+ unit tests & Playwright E2E."],
      ], 12, PAL.ink),
      { x: 0.68, y: 6.1, w: 11.94, h: 0.64, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 7 — BUSINESS, FINAL PRICING & GROWTH (Matches original Slide 6 1:1)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Present our finalized pricing model and growth plan: Starter Free (₹0), Owner Plus (₹399/mo or ₹299/mo billed yearly), Accountant Partner (₹99/client/mo or ₹149 Pro with Scrutiny Pack) plus ₹200 activation bonus and 20% recurring share, ~₹60/mo target cost-to-serve, and 5-phase GTM chevron strip."
    );
    addHeader(s, "The business: who pays, final pricing, and how we grow");

    // Card 1: Who we serve (Lavender)
    addCard(s, { x: 0.48, y: 1.16, w: 3.92, h: 3.22, fill: PAL.lavFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText("Who we serve", { x: 0.64, y: 1.28, w: 3.6, h: 0.34, isTextBox: true, margin: 0, align: "center", fontSize: 14.5, bold: true, color: PAL.navy });
    s.addText(
      [
        { text: "• Micro shops, bakeries, machine shops, pharmacies & transporters (both GST and non-GST).", options: { breakLine: true, paraSpaceAfter: 8 } },
        { text: "• Small-business ", options: {} }, { text: "Accountants", options: { color: PAL.red, bold: true } }, { text: " managing 20–200 MSMEs tired of chasing bills.", options: { breakLine: true, paraSpaceAfter: 8 } },
        { text: "• Neighbourhood ", options: {} }, { text: "JanAI Café kiosks", options: { color: PAL.red, bold: true } }, { text: " assisting owners in EN/HI/KN among ", options: {} }, { text: "6.3 crore MSMEs.", options: { color: PAL.red, bold: true } },
      ],
      { x: 0.66, y: 1.68, w: 3.56, h: 2.56, isTextBox: true, margin: 0, fontSize: 11.4, color: PAL.ink }
    );

    // Card 2: How we earn (Mint green with clear pricing boxes)
    addCard(s, { x: 4.62, y: 1.16, w: 4.1, h: 3.22, fill: PAL.mintFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText("How we earn (Final Pricing)", { x: 4.78, y: 1.28, w: 3.78, h: 0.34, isTextBox: true, margin: 0, align: "center", fontSize: 14.5, bold: true, color: PAL.navy });

    // Inner Pricing Mini-Cards
    addCard(s, { x: 4.76, y: 1.68, w: 1.84, h: 1.48, fill: PAL.white, border: PAL.navy, borderW: 1, radius: 0.1 });
    s.addText(
      [
        { text: "Starter & Plus\n", options: { bold: true, fontSize: 11.5, color: PAL.ink, breakLine: true } },
        { text: "₹0 Free forever\n", options: { bold: true, fontSize: 10.5, color: PAL.emerald, breakLine: true } },
        { text: "Plus: ₹399/mo\n", options: { bold: true, fontSize: 11.5, color: PAL.red, breakLine: true } },
        { text: "(₹299/mo yearly)\nUnlimited bills, voice, e-way & alerts", options: { fontSize: 9.5, color: PAL.ink2 } },
      ],
      { x: 4.84, y: 1.74, w: 1.68, h: 1.36, isTextBox: true, margin: 0, align: "center", valign: "middle" }
    );

    addCard(s, { x: 6.72, y: 1.68, w: 1.84, h: 1.48, fill: PAL.white, border: PAL.navy, borderW: 1, radius: 0.1 });
    s.addText(
      [
        { text: "Accountant Plan\n", options: { bold: true, fontSize: 11.5, color: PAL.ink, breakLine: true } },
        { text: "₹99/client/mo\n", options: { bold: true, fontSize: 11.5, color: PAL.red, breakLine: true } },
        { text: "₹149/mo Pro\n", options: { bold: true, fontSize: 10.5, color: PAL.navy, breakLine: true } },
        { text: "Scrutiny ZIPs, bulk review & live ledger", options: { fontSize: 9.5, color: PAL.ink2 } },
      ],
      { x: 6.8, y: 1.74, w: 1.68, h: 1.36, isTextBox: true, margin: 0, align: "center", valign: "middle" }
    );

    s.addText(
      runsFrom([
        ["Cost to serve: ", { bold: true }], ["~₹60/shop/mo", { red: true }], [" (~85% margin on Plus). CAs earn "], ["₹200 first-return + 20% share", { navy: true }], [" for 12 mo."],
      ], 10.8, PAL.ink, "center"),
      { x: 4.76, y: 3.24, w: 3.82, h: 1.0, isTextBox: true, margin: 0, align: "center", valign: "middle" }
    );

    // Card 3: Why we are different (Cream yellow)
    addCard(s, { x: 8.94, y: 1.16, w: 3.88, h: 3.22, fill: PAL.creamFill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
    s.addText("Why we are different", { x: 9.1, y: 1.28, w: 3.56, h: 0.34, isTextBox: true, margin: 0, align: "center", fontSize: 14.5, bold: true, color: PAL.navy });
    s.addText(
      [
        { text: "• Billing apps (Vyapar / Tally) wait for ", options: {} }, { text: "manual typing", options: { color: PAL.red, bold: true } }, { text: "; Lekha reads photos, voice & emails.", options: { breakLine: true, paraSpaceAfter: 7 } },
        { text: "• Tracks ", options: {} }, { text: "all 8+ compliance laws", options: { color: PAL.red, bold: true } }, { text: " beyond GST (FSSAI, TDS, PF/ESI, ROC).", options: { breakLine: true, paraSpaceAfter: 7 } },
        { text: "• Warns ", options: {} }, { text: "early in rupees", options: { color: PAL.red, bold: true } }, { text: " before ITC loss or truck detention, with 48 cited laws." },
      ],
      { x: 9.12, y: 1.68, w: 3.52, h: 2.56, isTextBox: true, margin: 0, fontSize: 11.4, color: PAL.ink }
    );

    // Middle: How we grow — 5 native chevron blocks matching original Slide 6
    s.addText("How we grow", { x: 0.48, y: 4.5, w: 3.0, h: 0.32, isTextBox: true, margin: 0, fontSize: 15, bold: true, color: PAL.navy });
    const chevrons = [
      { t: "Pilot", d: "3 accountants and\n10 MSMEs in 90 days", fill: PAL.blueFill },
      { t: "Partners", d: "Trade bodies, truck\nunions & JanAI Cafés", fill: PAL.mintFill },
      { t: "Referrals", d: "CA QR onboard link\n(₹200 + 20% share)", fill: PAL.peachFill },
      { t: "Scale", d: "More states & Indian\nlanguages by config", fill: PAL.lavFill },
      { t: "Add-ons", d: "Lender MSME loans\nwith owner consent", fill: PAL.roseFill },
    ];
    for (let i = 0; i < chevrons.length; i++) {
      const ch = chevrons[i], cx = 0.48 + i * 2.48;
      s.addShape("chevron", { x: cx, y: 4.86, w: 2.42, h: 1.12, fill: { color: ch.fill }, line: { color: PAL.navy, width: 1.1 } });
      s.addText(
        [
          { text: ch.t + "\n", options: { bold: true, fontSize: 13.5, color: PAL.navy, breakLine: true } },
          { text: ch.d, options: { fontSize: 10.6, color: PAL.ink } },
        ],
        { x: cx + 0.24, y: 4.94, w: 1.94, h: 0.96, isTextBox: true, margin: 0, align: "center", valign: "middle" }
      );
    }

    // Bottom orange-bordered peach Jobs strip
    addCard(s, { x: 0.48, y: 6.14, w: 12.34, h: 0.72, fill: PAL.peachFill, border: PAL.orange, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Jobs & Livelihoods. ", { red: true, size: 12.5 }],
        ["Accountants serve 2x clients without extra staff. ", { bold: false }],
        ["JanAI Café operators", { red: true }],
        [" earn per assisted MSME, and trained local youth work as community compliance helpers."],
      ], 12, PAL.ink),
      { x: 0.68, y: 6.2, w: 11.94, h: 0.6, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 8 — FEASIBILITY, IMPACT & NATIVE CHART (Matches original Slide 7 1:1)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Show risk mitigations in our exact table layout, our fixed native horizontal bar chart (fixing 1.0/2.0/3.0 to real category labels), verified eval tiles, and Real vs Simulated cards."
    );
    addHeader(s, "Can we build it? Feasibility, impact and sources");

    // Left Risk / Mitigation table matching Slide 7 palette (#1C4482 header, #FCE6E8 left col, #E3EFF8 right col)
    const rows = [
      [
        { text: "What could go wrong", options: { fill: { color: PAL.navy }, color: PAL.white, bold: true, fontSize: 12.5, align: "center" } },
        { text: "How we handle it", options: { fill: { color: PAL.navy }, color: PAL.white, bold: true, fontSize: 12.5, align: "center" } },
      ],
      [
        { text: "AI may misread a messy bill or notice.", options: { fill: { color: PAL.roseFill }, color: PAL.ink, bold: true, fontSize: 11.2 } },
        { text: "Dual-pass Reader + Verifier cross-check. Unclear fields are asked cleanly — never guessed. Inline manual bill editor on web.", options: { fill: { color: PAL.blueFill }, color: PAL.ink, fontSize: 11 } },
      ],
      [
        { text: "Laws change or non-tax Q (FSSAI / PF).", options: { fill: { color: PAL.roseFill }, color: PAL.ink, bold: true, fontSize: 11.2 } },
        { text: "48 dated sourced laws in pgvector. Tax unknowns escalate to the CA; FSSAI, shops & trade Qs link direct to FoSCoS / NSWS.", options: { fill: { color: PAL.blueFill }, color: PAL.ink, fontSize: 11 } },
      ],
      [
        { text: "No live GSTN sandbox in a hackathon.", options: { fill: { color: PAL.roseFill }, color: PAL.ink, bold: true, fontSize: 11.2 } },
        { text: "Swappable src/portal/ connector behind one interface, clearly labelled SIMULATED everywhere, with portal-down auto-retry.", options: { fill: { color: PAL.blueFill }, color: PAL.ink, fontSize: 11 } },
      ],
      [
        { text: "Weak networks, cheap phones & low literacy.", options: { fill: { color: PAL.roseFill }, color: PAL.ink, bold: true, fontSize: 11.2 } },
        { text: "Runs inside Telegram & WhatsApp with Sarvam EN/HI/KN voice notes, outbox retries & PIN-gated JanAI Café mode.", options: { fill: { color: PAL.blueFill }, color: PAL.ink, fontSize: 11 } },
      ],
    ];
    s.addTable(rows, {
      x: 0.48, y: 1.24, w: 6.86, h: 4.18,
      colW: [2.28, 4.58],
      border: { type: "solid", color: PAL.navy, pt: 1 },
      margin: [0.08, 0.12, 0.08, 0.12],
      valign: "middle",
    });

    // Right top: Native Horizontal Bar Chart matching original orange bars, WITH FIXED CATEGORY LABELS!
    s.addChart(
      pres.ChartType.bar,
      [{ name: "Hours / month", labels: ["Accountant only", "Manual / Bag", "With Lekha.ai"], values: [15, 20, 5] }],
      {
        x: 7.56, y: 1.18, w: 5.26, h: 2.86,
        barDir: "bar",
        showTitle: true,
        title: "Owner hours on paperwork each month",
        titleFontFace: "+mn-lt",
        titleFontSize: 13.5,
        titleColor: PAL.ink,
        showLegend: false,
        showValue: true,
        dataLabelPosition: "inEnd",
        dataLabelColor: PAL.white,
        dataLabelFontFace: "+mn-lt",
        dataLabelFontSize: 11,
        chartColors: [PAL.orange, PAL.red, PAL.emerald],
        catAxisLabelColor: PAL.ink,
        catAxisLabelFontFace: "+mn-lt",
        catAxisLabelFontSize: 10.5,
        valAxisLabelColor: PAL.muted,
        valAxisLabelFontFace: "+mn-lt",
        valAxisLabelFontSize: 10,
        valAxisMaxVal: 24,
        valGridLine: { color: "D1D5DB", size: 0.5 },
        catGridLine: { style: "none" },
      }
    );

    // Right middle: 4 cream KPI tiles matching original Slide 7 styling
    const kpis = [
      { v: "< 15 s", l: "target to read bill" },
      { v: "90%+", l: "bill field target" },
      { v: "40 / 40", l: "rules & FSSAI evals" },
      { v: "6 / 6", l: "gauntlet mistakes" },
    ];
    for (let i = 0; i < kpis.length; i++) {
      const kx = 7.56 + i * 1.34;
      addCard(s, { x: kx, y: 4.18, w: 1.24, h: 1.22, fill: PAL.creamFill, border: PAL.orange, borderW: 1.25, radius: 0.14 });
      s.addText(kpis[i].v, { x: kx + 0.06, y: 4.3, w: 1.12, h: 0.44, isTextBox: true, margin: 0, align: "center", fontSize: 18.5, bold: true, color: PAL.red });
      s.addText(kpis[i].l, { x: kx + 0.06, y: 4.78, w: 1.12, h: 0.48, isTextBox: true, margin: 0, align: "center", fontSize: 10.5, color: PAL.ink });
    }

    // Bottom 3 pastel summary cards matching original Slide 7
    const footCards = [
      {
        fill: PAL.mintFill,
        parts: [
          ["Impact. ", { red: true }],
          ["Owners reclaim hours every month, avoid ₹100–₹200/day penalties, protect tax credit, and fewer trucks get detained."],
        ],
      },
      {
        fill: PAL.blueFill,
        parts: [
          ["Real in our product. ", { red: true }],
          ["Dual-pass bill reading, 8+ legal calendars, hi@ compliance inbox, GSTR-2B credit checks, manual inline edits, 3 channels & PIN gate."],
        ],
      },
      {
        fill: PAL.peachFill,
        parts: [
          ["Simulated and labelled. ", { red: true }],
          ["Mock GST portal (e-way & filing ARN), demo supplier filings, and WhatsApp Cloud API (awaiting Meta review; Telegram & web live)."],
        ],
      },
    ];
    for (let i = 0; i < footCards.length; i++) {
      const fx = 0.48 + i * 4.18;
      addCard(s, { x: fx, y: 5.58, w: 4.0, h: 1.24, fill: footCards[i].fill, border: PAL.navy, borderW: 1.15, radius: 0.14 });
      s.addText(runsFrom(footCards[i].parts, 11.2, PAL.ink), { x: fx + 0.16, y: 5.66, w: 3.68, h: 1.08, isTextBox: true, margin: 0, valign: "middle" });
    }
  }

  // =========================================================================
  // SLIDE 9 — PRODUCT SHOWCASE (3 Unmistakable Role Workspaces — Clean Trio)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Show the redesigned role-distinct interfaces cleanly side-by-side: Warm Counter Paper Owner Desk (/app), Deep Navy Accountant Console (/ca), and High-Contrast JanAI Café Kiosk (/janai), plus Credit Guard & Truck Shield protection."
    );
    addHeader(s, "Inside Lekha.ai: Role-distinct workspaces & rupee-protection views");

    const showcase = [
      {
        x: 0.48, fill: PAL.blueFill, border: PAL.navy,
        shot: "owner_home", label: "/app · Shop Owner Command Desk",
        parts: [
          ["Warm Counter Paper UX: ", { navy: true }],
          ["Top action radar surfaces overdue items, Credit Guard risk & Truck alerts, with "],
          ["inline manual bill edits & pause controls.", { red: true }],
        ],
      },
      {
        x: 4.65, fill: PAL.lavFill, border: PAL.navy,
        shot: "ca_clients", label: "/ca · Accountant Practice Workbench",
        parts: [
          ["Deep Navy Console: ", { navy: true }],
          ["Accountants manage 20–200 MSMEs in one view — flagging "],
          ["overdue compliance, at-risk ITC & Part-B drafts.", { red: true }],
        ],
      },
      {
        x: 8.82, fill: PAL.mintFill, border: PAL.emerald,
        shot: "owner_credit", label: "/app/credit · Tax Credit Vault",
        parts: [
          ["Safe vs At-Risk Split: ", { navy: true }],
          ["Green/red ITC meter pins unfiled suppliers at the top & drafts chase texts "],
          ["sent only on owner OK.", { red: true }],
        ],
      },
    ];
    for (const c of showcase) {
      addCard(s, { x: c.x, y: 1.18, w: 4.02, h: 4.46, fill: c.fill, border: c.border, borderW: 1.25, radius: 0.14 });
      const shotH = addFramedShot(s, { x: c.x + 0.12, y: 1.32, w: 3.78, shotName: c.shot, label: c.label, border: c.border, bg: PAL.white });
      s.addText(runsFrom(c.parts, 11, PAL.ink), { x: c.x + 0.18, y: 1.32 + shotH + 0.16, w: 3.66, h: 1.48, isTextBox: true, margin: 0, valign: "top" });
    }

    // Bottom full-width showcase highlight (Truck Shield + JanAI Kiosk)
    addCard(s, { x: 0.48, y: 5.82, w: 12.36, h: 0.96, fill: PAL.creamFill, border: PAL.orange, borderW: 1.2, radius: 0.14 });
    s.addText(
      runsFrom([
        ["Also redesigned for zero confusion: ", { red: true, size: 12 }],
        ["/app/trucks displays a dark highway consignment board blocking 180-day challans & flagging 8h expiry, while ", { bold: false }],
        ["/janai", { navy: true }],
        [" puts Kiosk operators in a high-contrast assisted flow gated by spoken consent & Café PIN 2468."],
      ], 11.4, PAL.ink),
      { x: 0.68, y: 5.9, w: 11.96, h: 0.8, isTextBox: true, margin: 0, valign: "middle" }
    );
  }

  // =========================================================================
  // SLIDE 10 — LIVE DEMO & JUDGE ACCESS (Consistent white + navy + pastel QR card)
  // =========================================================================
  {
    const s = pres.addSlide({ masterName: "CONTENT_WHITE" });
    s.addNotes(
      "Invite judges to scan the QR to try /try live on their phone right now, test an FSSAI question (confirming it links directly to FoSCoS without telling them to ask an accountant), inspect /live, run the 6-mistake gauntlet (/demo?as=gauntlet) & CA console (/demo?as=accountant), and play the Sarvam Story Mode (/story)."
    );
    addHeader(s, "Try Lekha.ai live: judge access, gauntlet & story mode");

    const doors = [
      {
        fill: PAL.mintFill, icon: "LuSend", title: "Live Web Chat (/try) & Telegram Bot",
        parts: [
          ["Send a sample bill, speak EN / HI / KN voice notes, or ask "],
          ["\"Do I need FSSAI renewal if I run a bakery?\"", { red: true }],
          [" — see live response & latency on "], ["/live.", { navy: true }],
        ],
      },
      {
        fill: PAL.blueFill, icon: "LuFlaskConical", title: "6-Mistake Gauntlet & Accountant Console",
        parts: [
          ["Open "], ["/demo?as=gauntlet", { navy: true }], [" (Vijaya Precision Works) for custom compliance reminders & inline bill edits, and "], ["/demo?as=accountant", { navy: true }], [" for DRC-01C triage & evals."],
        ],
      },
      {
        fill: PAL.creamFill, icon: "LuPlay", title: "JanAI Café (/demo?as=janai) & Story Mode (/story)",
        parts: [
          ["Test assisted kiosk capture with Café PIN "], ["2468", { red: true }], [" or watch our one-month MSME compliance story voiced by "], ["Sarvam Bulbul v4.", { navy: true }],
        ],
      },
    ];
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i], dy = 1.2 + i * 1.12;
      addCard(s, { x: 0.48, y: dy, w: 7.62, h: 1.0, fill: d.fill, border: PAL.navy, borderW: 1.2, radius: 0.14 });
      s.addShape("ellipse", { x: 0.66, y: dy + 0.24, w: 0.52, h: 0.52, fill: { color: PAL.navy }, line: { type: "none" } });
      s.addImage({ data: await iconImg(d.icon, PAL.white), x: 0.78, y: dy + 0.36, w: 0.28, h: 0.28 });
      s.addText(d.title, { x: 1.32, y: dy + 0.1, w: 6.6, h: 0.28, isTextBox: true, margin: 0, fontSize: 13, bold: true, color: PAL.navy });
      s.addText(runsFrom(d.parts, 10.8, PAL.ink), { x: 1.32, y: dy + 0.4, w: 6.6, h: 0.52, isTextBox: true, margin: 0, valign: "top" });
    }

    // Crisp mini previews of /try & /story bottom-left
    addFramedShot(s, { x: 0.48, y: 4.56, w: 3.72, shotName: "try_chat", label: "/try · Live Bot & Chat", border: PAL.navy, bg: PAL.white });
    addFramedShot(s, { x: 4.38, y: 4.56, w: 3.72, shotName: "story_mode", label: "/story · Sarvam Bulbul v4 Story", border: PAL.purple, bg: PAL.lavFill });

    // Right QR Standee card (matches pastel blue + navy style)
    addCard(s, { x: 8.36, y: 1.2, w: 4.46, h: 5.62, fill: PAL.blueFill, border: PAL.navy, borderW: 1.5, radius: 0.18 });
    addCard(s, { x: 8.66, y: 1.46, w: 3.86, h: 0.62, fill: PAL.navy, border: null, radius: 0.12 });
    s.addText("Lekha.ai · Judge Access", { x: 8.66, y: 1.46, w: 3.86, h: 0.62, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize: 15, bold: true, color: PAL.white });

    addCard(s, { x: 8.94, y: 2.3, w: 3.3, h: 3.3, fill: PAL.white, border: PAL.navy, borderW: 1, radius: 0.14 });
    s.addImage({ data: await qrImg("https://lekhaai.vercel.app/try"), x: 9.14, y: 2.5, w: 2.9, h: 2.9 });

    s.addText("Scan to open /try on mobile", { x: 8.54, y: 5.78, w: 4.1, h: 0.36, isTextBox: true, margin: 0, align: "center", fontSize: 16, bold: true, color: PAL.navy });
    s.addText("lekhaai.vercel.app/try", { x: 8.54, y: 6.18, w: 4.1, h: 0.32, isTextBox: true, margin: 0, align: "center", fontFace: "Courier New", fontSize: 13, bold: true, color: PAL.red });
  }

  mkdirSync("docs", { recursive: true });
  mkdirSync("presentations", { recursive: true });
  const outPres = path.resolve("presentations/01_OriginalStyle_Academic_Upgraded.pptx");
  const outRepo = path.resolve("docs/Lekha.AI_Tech4Bharat_Deck_OriginalStyle.pptx");
  const outCanonical = path.resolve("docs/Lekha.AI_Tech4Bharat_Deck.pptx");
  const outDownloads = "/home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck_OriginalStyle.pptx";
  await pres.writeFile({ fileName: outPres });
  await applyTheme(outPres, THEME);
  copyFileSync(outPres, outRepo);
  copyFileSync(outPres, outCanonical);
  copyFileSync(outPres, outDownloads);
  console.log(`Built original-style deck:\n  - ${outPres}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
