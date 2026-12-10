/**
 * Shared PPTX generation primitives used across all 4 hackathon decks.
 */
import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
export const pptxgen = require("/tmp/deck-tools/node_modules/pptxgenjs");
export const { applyTheme } = require("/home/chirag/.gemini/config/skills/pptx/scripts/apply_theme.js");
const React = require("/tmp/deck-tools/node_modules/react");
const ReactDOMServer = require("/tmp/deck-tools/node_modules/react-dom/server");
const sharp = require("/tmp/deck-tools/node_modules/sharp");
const QRCode = require("/tmp/deck-tools/node_modules/qrcode");
const Lu = require("/tmp/deck-tools/node_modules/react-icons/lu");

export const SHOT_DIR = "/tmp/deck-shots";
export const OUT_DIR = "presentations";

export const H_PAL = {
  band: "111512",
  band2: "262D28",
  darkCard: "1B211D",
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
  navyCA: "0F1B2D",
  line: "E2E0D8",
  lineDark: "3A423D",
  mutedLight: "D2D6CF",
};

export const HIGHLIGHTER_THEME = {
  name: "Lekha Highlighter",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "111512", lt1: "F7F6F2", dk2: "3D433F", lt2: "FFFFFF",
    accent1: "FFD84A", accent2: "0A7A46", accent3: "C4361D", accent4: "2350D8", accent5: "8F5600", accent6: "2B322D",
    hlink: "2350D8", folHlink: "4D5450",
  },
};

const iconCache = new Map();
export async function iconImg(name, colorHex, size = 256) {
  const key = `${name}:${colorHex}:${size}`;
  if (iconCache.has(key)) return iconCache.get(key);
  const Icon = Lu[name];
  if (!Icon) throw new Error(`Missing react-icon: ${name}`);
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Icon, { color: `#${colorHex}`, size, strokeWidth: 2.1 })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  const data = "image/png;base64," + buf.toString("base64");
  iconCache.set(key, data);
  return data;
}

const shotCache = new Map();
export function shotImg(name) {
  if (shotCache.has(name)) return shotCache.get(name);
  const p = path.join(SHOT_DIR, `${name}.png`);
  if (!existsSync(p)) throw new Error(`Missing deck screenshot: ${p}`);
  const data = "image/png;base64," + readFileSync(p).toString("base64");
  shotCache.set(name, data);
  return data;
}

export async function qrImg(url, dark = "#111512", light = "#FFFFFF") {
  const buf = await QRCode.toBuffer(url, { width: 512, margin: 1, color: { dark, light } });
  return "image/png;base64," + buf.toString("base64");
}

const logoCache = new Map();
/** Official Lekha AI mark (black tile, white L, highlighter yellow tick) rasterized from src/app/icon.svg */
export async function lekhaLogoImg({ onDark = false, size = 256 } = {}) {
  const key = `${onDark}:${size}`;
  if (logoCache.has(key)) return logoCache.get(key);
  let svg = readFileSync(path.resolve("src/app/icon.svg"), "utf8");
  if (onDark) {
    svg = svg.replace(
      '<rect width="32" height="32" rx="9" fill="#111512"/>',
      '<rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.5" fill="#111512" stroke="#FFD84A" stroke-width="1.2"/>'
    );
  }
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  const data = "image/png;base64," + buf.toString("base64");
  logoCache.set(key, data);
  return data;
}

export function addCard(slide, { x, y, w, h, fill = H_PAL.white, border = H_PAL.line, borderW = 1, radius = 0.14 }) {
  slide.addShape("roundRect", {
    x, y, w, h,
    fill: { color: fill },
    line: border ? { color: border, width: borderW } : { type: "none" },
    rectRadius: radius,
  });
}

export async function addIconBadge(slide, { x, y, size = 0.46, bg, iconName, iconColor }) {
  slide.addShape("ellipse", { x, y, w: size, h: size, fill: { color: bg }, line: { type: "none" } });
  const pad = size * 0.23;
  slide.addImage({
    data: await iconImg(iconName, iconColor),
    x: x + pad, y: y + pad, w: size - pad * 2, h: size - pad * 2,
  });
}

export function addPill(slide, { x, y, w, h = 0.3, text, fill, color, bold = true, fontSize = 9.5, border = null }) {
  slide.addShape("roundRect", {
    x, y, w, h,
    fill: { color: fill },
    line: border ? { color: border, width: 1 } : { type: "none" },
    rectRadius: h / 2,
  });
  slide.addText(text, {
    x, y, w, h, isTextBox: true, margin: 0, align: "center", valign: "middle", fontSize, bold, color,
  });
}

/** Browser-framed Retina 16:10 screenshot mockup (imgH strictly = imgW * 0.625). */
export function addScreenMockup(slide, { x, y, w, shotName, urlLabel, caption = null, darkFrame = false }) {
  const chromeH = 0.26;
  const imgW = +(w - 0.08).toFixed(3);
  const imgH = +(imgW * 0.625).toFixed(3);
  const pad = 0.04;
  const capH = caption ? 0.32 : 0;
  const totalH = chromeH + imgH + pad + capH;

  addCard(slide, {
    x, y, w, h: totalH,
    fill: darkFrame ? H_PAL.darkCard : H_PAL.white,
    border: darkFrame ? H_PAL.lineDark : "CFCBC0",
    borderW: 1.2, radius: 0.12,
  });
  addCard(slide, {
    x: x + 0.03, y: y + 0.03, w: w - 0.06, h: chromeH - 0.03,
    fill: darkFrame ? H_PAL.band2 : H_PAL.ground2, border: null, radius: 0.08,
  });
  for (let i = 0; i < 3; i++) {
    const col = i === 0 ? "E15B44" : i === 1 ? "F2B705" : "1B9E5A";
    slide.addShape("ellipse", { x: x + 0.11 + i * 0.11, y: y + 0.1, w: 0.075, h: 0.075, fill: { color: col }, line: { type: "none" } });
  }
  slide.addText(urlLabel, {
    x: x + 0.5, y: y + 0.04, w: w - 0.62, h: chromeH - 0.05,
    isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontFace: "Courier New", fontSize: 8.2, bold: true, color: darkFrame ? H_PAL.mark : H_PAL.ink2,
  });
  slide.addImage({ data: shotImg(shotName), x: x + 0.04, y: y + chromeH + 0.02, w: imgW, h: imgH });
  if (caption) {
    slide.addText(caption, {
      x: x + 0.1, y: y + chromeH + imgH + 0.04, w: w - 0.2, h: 0.26,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontSize: 9.6, bold: true, color: darkFrame ? H_PAL.white : H_PAL.ink,
    });
  }
  return totalH;
}

export function addHeader(slide, { title, kicker, dark = false }) {
  if (kicker) {
    slide.addText(kicker, {
      x: 0.58, y: 0.28, w: 10.5, h: 0.24,
      isTextBox: true, margin: 0, fontSize: 10, bold: true, charSpacing: 1.3,
      color: dark ? H_PAL.mark : H_PAL.ink3,
    });
  }
  slide.addText(title, {
    x: 0.58, y: kicker ? 0.52 : 0.38, w: 12.17, h: 0.56,
    isTextBox: true, margin: 0, fontFace: "Cambria", fontSize: 23.5, bold: true,
    color: dark ? H_PAL.white : H_PAL.ink,
  });
}

export function registerStandardMasters(pres) {
  const lightFooter = [
    { line: { x: 0.58, y: 7.05, w: 12.17, h: 0, line: { color: H_PAL.line, width: 0.75 } } },
    { text: { text: "Lekha.ai · Tech4Bharat GAVS Hackathon 2026 · PS 3.1 · Team wrapchiktech", options: { x: 0.58, y: 7.1, w: 9.5, h: 0.25, fontSize: 9.2, color: H_PAL.ink3, margin: 0 } } },
  ];
  const darkFooter = [
    { line: { x: 0.58, y: 7.05, w: 12.17, h: 0, line: { color: H_PAL.lineDark, width: 0.75 } } },
    { text: { text: "Lekha.ai · Tech4Bharat GAVS Hackathon 2026 · PS 3.1 · Team wrapchiktech", options: { x: 0.58, y: 7.1, w: 9.5, h: 0.25, fontSize: 9.2, color: "9AA19B", margin: 0 } } },
  ];
  pres.defineSlideMaster({ title: "DARK_COVER", background: { color: H_PAL.band }, margin: [0.4, 0.58, 0.4, 0.58] });
  pres.defineSlideMaster({ title: "LIGHT_CONTENT", background: { color: H_PAL.ground }, objects: lightFooter, slideNumber: { x: 12.1, y: 7.08, w: 0.65, h: 0.28, fontSize: 9.2, color: H_PAL.ink3, align: "right" } });
  pres.defineSlideMaster({ title: "DARK_CONTENT", background: { color: H_PAL.band }, objects: darkFooter, slideNumber: { x: 12.1, y: 7.08, w: 0.65, h: 0.28, fontSize: 9.2, color: "9AA19B", align: "right" } });
}

export async function saveThemed(pres, theme, filename, extraCopies = []) {
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.resolve(OUT_DIR, filename);
  await pres.writeFile({ fileName: outPath });
  await applyTheme(outPath, theme);
  for (const cp of extraCopies) {
    mkdirSync(path.dirname(cp), { recursive: true });
    copyFileSync(outPath, cp);
  }
  console.log(`Built ${outPath}`);
  return outPath;
}
