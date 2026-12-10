/**
 * Clean helpers shared across the 5 bespoke Lekha AI presentations.
 * - Real Lekha AI square mark rasterized from src/app/icon.svg
 * - Auto-detected PNG aspect ratios (supports Retina shots & tight focal UI crops)
 * - Projector-safe typography (>= 10.5pt captions/badges, >= 11.5pt body)
 * - Native visual Margin Waterfall & Burden Comparison bars (LibreOffice/PowerPoint safe)
 */
import path from "node:path";
import { mkdirSync, readFileSync } from "node:fs";
import {
  pptxgen, applyTheme, OUT_DIR, SHOT_DIR,
  iconImg, shotImg, qrImg, lekhaLogoImg, addCard, addIconBadge, addPill,
} from "./shared.mjs";

export { pptxgen, applyTheme, iconImg, shotImg, qrImg, lekhaLogoImg, addCard, addIconBadge, addPill };

export const URL_DISPLAY = "lekhaai.xyz";
export const QR_URL = "https://lekhaai.xyz";

const ratioCache = new Map();
/** Reads actual pixel dimensions from PNG IHDR so focal crops never stretch. */
export function shotRatio(shotName) {
  if (ratioCache.has(shotName)) return ratioCache.get(shotName);
  const buf = readFileSync(path.join(SHOT_DIR, `${shotName}.png`));
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  const ratio = +(h / w).toFixed(4);
  ratioCache.set(shotName, ratio);
  return ratio;
}

export async function addWordmark(slide, { x, y, logoSize = 0.48, onDark = false, fontFace = "Noto Sans", fontSize = 20, textColor }) {
  slide.addImage({
    data: await lekhaLogoImg({ onDark }),
    x, y, w: logoSize, h: logoSize,
  });
  slide.addText("Lekha AI", {
    x: x + logoSize + 0.12,
    y,
    w: 1.68,
    h: logoSize,
    isTextBox: true,
    margin: 0,
    valign: "middle",
    wrap: true,
    fontFace,
    fontSize,
    bold: true,
    color: textColor || (onDark ? "FFFFFF" : "111512"),
  });
}

/**
 * Cleanly framed UI shot or zoomed focal crop.
 * Uses projector-readable >=10.5pt strip title & >=11pt caption (never tiny 8pt URLs).
 */
export function addFramedShot(slide, {
  x, y, w, shotName, label = null,
  dark = false,
  frameFill = null,
  barFill = null,
  border = "D6D3C9",
  labelColor = null,
  radius = 0.08,
  fontFace = "Noto Sans",
  caption = null,
  captionColor = null,
}) {
  const ratio = shotRatio(shotName);
  const chromeH = label ? 0.32 : 0.04;
  const imgW = +(w - 0.08).toFixed(3);
  const imgH = +(imgW * ratio).toFixed(3);
  const capH = caption ? 0.36 : 0;
  const totalH = +(chromeH + imgH + 0.06 + capH).toFixed(3);

  const fFill = frameFill || (dark ? "151B28" : "FFFFFF");
  const bFill = barFill || (dark ? "0B101C" : "EEF1F6");
  const lCol = labelColor || (dark ? "93C5FD" : "1E293B");

  addCard(slide, { x, y, w, h: totalH, fill: fFill, border, borderW: 1, radius });
  if (label) {
    slide.addShape("rect", { x: x + 0.03, y: y + 0.03, w: w - 0.06, h: chromeH - 0.03, fill: { color: bFill }, line: { type: "none" } });
    for (let i = 0; i < 3; i++) {
      const col = i === 0 ? "E15B44" : i === 1 ? "F2B705" : "1B9E5A";
      slide.addShape("ellipse", { x: x + 0.12 + i * 0.11, y: y + 0.125, w: 0.08, h: 0.08, fill: { color: col }, line: { type: "none" } });
    }
    slide.addText(label, {
      x: x + 0.48, y: y + 0.03, w: w - 0.58, h: chromeH - 0.03,
      isTextBox: true, margin: 0, align: "center", valign: "middle", wrap: true,
      fontFace, fontSize: 10.2, bold: true, color: lCol,
    });
  }
  slide.addImage({ data: shotImg(shotName), x: x + 0.04, y: y + chromeH + 0.02, w: imgW, h: imgH });
  if (caption) {
    slide.addText(caption, {
      x: x + 0.08, y: y + chromeH + imgH + 0.05, w: w - 0.16, h: 0.3,
      isTextBox: true, margin: 0, align: "center", valign: "middle", wrap: true,
      fontFace, fontSize: 10.8, bold: true, color: captionColor || (dark ? "F8FAFC" : "1E293B"),
    });
  }
  return totalH;
}

/** Flush QR banner card without rounded-bottom-corner notches. */
export async function addQrAccessCard(slide, {
  x, y, w, h,
  bannerFill, bannerTextColor, title, sublines, urlText = URL_DISPLAY,
  accentColor = "1D4ED8", border = null, fontFace = "Noto Sans", headFont = "Noto Sans", onDark = false,
}) {
  addCard(slide, { x, y, w, h, fill: "FFFFFF", border, borderW: border ? 1.2 : 0, radius: 0.08 });
  slide.addShape("rect", { x: x + 0.01, y: y + 0.01, w: w - 0.02, h: 0.66, fill: { color: bannerFill }, line: { type: "none" } });
  slide.addImage({ data: await lekhaLogoImg({ onDark: false }), x: x + 0.24, y: y + 0.15, w: 0.38, h: 0.38 });
  slide.addText(title, {
    x: x + 0.72, y: y + 0.11, w: w - 0.88, h: 0.46,
    isTextBox: true, margin: 0, valign: "middle", wrap: true,
    fontFace: headFont, fontSize: 15.5, bold: true, color: bannerTextColor,
  });

  const qrSize = Math.min(w - 0.95, 2.72);
  const qrX = x + (w - qrSize) / 2;
  slide.addImage({ data: await qrImg(QR_URL), x: qrX, y: y + 0.86, w: qrSize, h: qrSize });
  slide.addText(urlText, {
    x: x + 0.2, y: y + 0.96 + qrSize, w: w - 0.4, h: 0.36,
    isTextBox: true, margin: 0, align: "center", wrap: true,
    fontFace: "DejaVu Sans Mono", fontSize: 14.5, bold: true, color: accentColor,
  });
  slide.addText(sublines, {
    x: x + 0.22, y: y + 1.38 + qrSize, w: w - 0.44, h: h - qrSize - 1.54,
    isTextBox: true, margin: 0, align: "center", wrap: true,
    fontFace, fontSize: 10.8, color: "334155",
  });
}

/** Stacked proportional Margin Breakdown strip for ₹399/mo Owner Plus (replaces raw 4-bar comparison). */
export function addMarginWaterfall(slide, {
  x, y, w, h, dark = false,
  cAi = "C4361D", cInfra = "B45309", cMargin = "0A7A46",
  fontFace = "Noto Sans", titleColor, textColor, mutedColor, bgCard, borderColor,
}) {
  addCard(slide, { x, y, w, h, fill: bgCard, border: borderColor, radius: 0.08 });
  slide.addText("86.5% Direct Margin (₹345 Kept / ₹399 Mo)", {
    x: x + 0.22, y: y + 0.14, w: w - 0.44, h: 0.34,
    isTextBox: true, margin: 0, wrap: true, fontFace, fontSize: 11.8, bold: true, color: titleColor,
  });
  slide.addText("Basis: 40 dual-pass bills + 20 voice mins + 15 RAG calls/mo", {
    x: x + 0.22, y: y + 0.5, w: w - 0.44, h: 0.28,
    isTextBox: true, margin: 0, wrap: true, fontFace, fontSize: 10.2, color: mutedColor,
  });

  const barX = x + 0.22, barY = y + 0.88, barW = w - 0.44, barH = 0.56;
  const wAi = +(barW * (38 / 399)).toFixed(3);
  const wInf = +(barW * (16 / 399)).toFixed(3);
  const wGm = +(barW - wAi - wInf).toFixed(3);

  slide.addShape("rect", { x: barX, y: barY, w: wAi, h: barH, fill: { color: cAi }, line: { type: "none" } });
  slide.addShape("rect", { x: barX + wAi, y: barY, w: wInf, h: barH, fill: { color: cInfra }, line: { type: "none" } });
  slide.addShape("rect", { x: barX + wAi + wInf, y: barY, w: wGm, h: barH, fill: { color: cMargin }, line: { type: "none" } });

  slide.addText("₹345 Gross Margin (86.5%)", {
    x: barX + wAi + wInf + 0.08, y: barY, w: wGm - 0.16, h: barH,
    isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace, fontSize: 12, bold: true, color: "FFFFFF",
  });

  const legY = barY + barH + 0.14;
  slide.addText("■ AI & Voice ₹38 (9.5%)   ■ Cloud & DB ₹16 (4.0%)", {
    x: barX, y: legY, w: barW, h: 0.28,
    isTextBox: true, margin: 0, wrap: true, fontFace, fontSize: 10.6, bold: true, color: textColor,
  });
  slide.addText("66.4% Net GM via CA channel after 20% partner share (₹1,158 CA CAC · ~3-mo payback)", {
    x: barX, y: legY + 0.3, w: barW, h: 0.44,
    isTextBox: true, margin: 0, wrap: true, fontFace, fontSize: 10.6, color: mutedColor,
  });
}

/** Proportional 18.0 hrs -> 1.5 hrs horizontal reduction bar. */
export function addHoursReductionBar(slide, {
  x, y, w, h, cOld = "C4361D", cNew = "0A7A46",
  bgCard = "FFFFFF", borderColor = "D6D3C9", titleColor = "111512", textColor = "334155", fontFace = "Noto Sans",
}) {
  addCard(slide, { x, y, w, h, fill: bgCard, border: borderColor, radius: 0.08 });
  slide.addText("92% Drop in Monthly Owner Paperwork (18.0 hrs → 1.5 hrs)", {
    x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.32,
    isTextBox: true, margin: 0, wrap: true, fontFace, fontSize: 11.8, bold: true, color: titleColor,
  });
  const bx = x + 0.2, bw = w - 0.4;
  slide.addText("Manual Spreadsheets: 18.0 hrs/mo", { x: bx, y: y + 0.52, w: bw, h: 0.24, isTextBox: true, margin: 0, fontFace, fontSize: 10.5, bold: true, color: textColor });
  slide.addShape("rect", { x: bx, y: y + 0.78, w: bw, h: 0.32, fill: { color: cOld }, line: { type: "none" } });

  slide.addText("With Lekha AI Review: 1.5 hrs/mo", { x: bx, y: y + 1.2, w: bw, h: 0.24, isTextBox: true, margin: 0, fontFace, fontSize: 10.5, bold: true, color: titleColor });
  slide.addShape("rect", { x: bx, y: y + 1.46, w: +(bw * (1.5 / 18)).toFixed(3), h: 0.32, fill: { color: cNew }, line: { type: "none" } });
}

export async function saveDeckFile(pres, fileName, themeMeta) {
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.resolve(OUT_DIR, fileName);
  await pres.writeFile({ fileName: outPath });
  await applyTheme(outPath, themeMeta);
  console.log(`Built ${outPath}`);
  return outPath;
}
