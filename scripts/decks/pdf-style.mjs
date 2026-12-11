/**
 * Shared visual system modeled faithfully on Lekha.AI_Tech4Bharat_Deck.pdf,
 * replacing the legacy purple oval with the official Lekha.ai logo and wordmark.
 */
import path from "path";
import { pptxgen, iconImg, shotImg, qrImg, lekhaLogoImg, addCard, applyTheme } from "./shared.mjs";

export const PDF = {
  bg: "FFFFFF",
  navy: "0F1E46",
  blue: "0066B2",
  blueLight: "DBEAFE",
  crimson: "C00000",
  gold: "D97706",
  mint: "047857",
  ink: "1E293B",
  muted: "475569",
  subtle: "64748B",
  line: "CBD5E1",
  divider: "E2E8F0",
  rowAlt: "F8FAFC",
  white: "FFFFFF",
  markGold: "FFD84A",
};

export const TONES = {
  blue: { fill: "EFF6FF", border: "93C5FD", accent: "0066B2", badge: "0F1E46", title: "0F1E46" },
  mint: { fill: "ECFDF5", border: "6EE7B7", accent: "047857", badge: "047857", title: "065F46" },
  peach: { fill: "FFF7ED", border: "FDBA74", accent: "C2410C", badge: "C2410C", title: "9A3412" },
  rose: { fill: "FEF2F2", border: "FCA5A5", accent: "C00000", badge: "C00000", title: "991B1B" },
  lavender: { fill: "F5F3FF", border: "C4B5FD", accent: "4F46E5", badge: "4F46E5", title: "3730A3" },
  gold: { fill: "FFFBEB", border: "FCD34D", accent: "B45309", badge: "B45309", title: "92400E" },
  slate: { fill: "F8FAFC", border: "CBD5E1", accent: "0F1E46", badge: "0F1E46", title: "0F1E46" },
  navy: { fill: "0F1E46", border: "0F1E46", accent: "FFD84A", badge: "0066B2", title: "FFFFFF" },
};

export const FONT = "Noto Sans";

export function createPdfPresentation({ title, subject }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Lekha.ai · Team wrapchiktech";
  pres.company = "Lekha.ai · Tech4Bharat GAVS Hackathon 2026";
  pres.title = title;
  pres.subject = subject;
  return pres;
}

export function richRuns(parts, { fontSize = 23, color = PDF.navy, bold = true } = {}) {
  return parts.map((p) => {
    if (typeof p === "string") {
      return { text: p, options: { fontFace: FONT, fontSize, color, bold } };
    }
    const c = p.red ? PDF.crimson : p.blue ? PDF.blue : p.gold ? PDF.gold : p.mint ? PDF.mint : (p.color || color);
    return {
      text: p.text,
      options: {
        fontFace: FONT,
        fontSize: p.fontSize ?? fontSize,
        color: c,
        bold: p.bold ?? bold,
      },
    };
  });
}

export async function addPdfChrome(slide, { footerText, slideNum, totalSlides, isCover = false }) {
  slide.background = { color: PDF.bg };

  if (!isCover) {
    const logo = await lekhaLogoImg({ onDark: false, size: 256 });
    slide.addImage({ data: logo, x: 0.55, y: 0.21, w: 0.36, h: 0.36 });
    slide.addText(
      [
        { text: "Lekha", options: { fontFace: FONT, fontSize: 16, bold: true, color: PDF.navy } },
        { text: ".ai", options: { fontFace: FONT, fontSize: 16, bold: true, color: PDF.subtle } },
      ],
      { x: 0.96, y: 0.22, w: 2.0, h: 0.34, margin: 0, valign: "middle" }
    );
    slide.addShape("rect", {
      x: 0.55, y: 0.65, w: 12.23, h: 0.014,
      fill: { color: PDF.divider }, line: { type: "none" },
    });
  }

  // Top-right event badge matching Lekha.AI_Tech4Bharat_Deck.pdf
  slide.addText("TECH4BHARAT", {
    x: 9.7, y: 0.18, w: 3.08, h: 0.20,
    fontFace: FONT, fontSize: 10, bold: true, color: PDF.navy, align: "right", margin: 0,
  });
  slide.addText("GAVS HACKATHON · PS 3.1", {
    x: 9.4, y: 0.37, w: 3.38, h: 0.20,
    fontFace: FONT, fontSize: 8.8, bold: true, color: PDF.gold, align: "right", margin: 0,
  });

  // Full-width bottom royal blue footer bar
  slide.addShape("rect", {
    x: 0, y: 6.96, w: 13.333, h: 0.54,
    fill: { color: PDF.blue }, line: { type: "none" },
  });
  slide.addText(footerText, {
    x: 0.65, y: 7.03, w: 11.4, h: 0.38,
    fontFace: FONT, fontSize: 10.5, bold: true, color: PDF.white,
    align: "center", valign: "middle", margin: 0,
  });
  slide.addText(`${slideNum} / ${totalSlides}`, {
    x: 12.0, y: 7.03, w: 0.85, h: 0.38,
    fontFace: FONT, fontSize: 9.5, bold: true, color: PDF.blueLight,
    align: "right", valign: "middle", margin: 0,
  });
}

export function addPdfTitle(slide, titleParts, subtitle) {
  slide.addText(richRuns(titleParts, { fontSize: 22.5, color: PDF.navy, bold: true }), {
    x: 0.55, y: 0.72, w: 12.23, h: 0.46, margin: 0, valign: "middle",
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55, y: 1.19, w: 12.23, h: 0.29,
      fontFace: FONT, fontSize: 11.2, color: PDF.muted, margin: 0, valign: "middle",
    });
  }
}

export async function addCoverSlide(pres, {
  kicker,
  titleParts,
  subtitle,
  highlights,
  metaPills,
  shotName,
  shotCaption,
  footerText,
  totalSlides,
}) {
  const slide = pres.addSlide();
  await addPdfChrome(slide, { footerText, slideNum: 1, totalSlides, isCover: true });

  // Top-left official Lekha.ai logo + wordmark (replaces legacy oval)
  const logo = await lekhaLogoImg({ onDark: false, size: 256 });
  slide.addImage({ data: logo, x: 0.6, y: 0.42, w: 0.72, h: 0.72 });
  slide.addText(
    [
      { text: "Lekha", options: { fontFace: FONT, fontSize: 28, bold: true, color: PDF.navy } },
      { text: ".ai", options: { fontFace: FONT, fontSize: 28, bold: true, color: PDF.subtle } },
    ],
    { x: 1.44, y: 0.47, w: 3.4, h: 0.62, margin: 0, valign: "middle" }
  );

  // Kicker pill
  if (kicker) {
    const kw = Math.min(7.15, Math.max(5.5, kicker.length * 0.095 + 0.55));
    addCard(slide, { x: 0.6, y: 1.38, w: kw, h: 0.34, fill: "EFF6FF", border: "93C5FD", radius: 0.16 });
    slide.addText(kicker, {
      x: 0.74, y: 1.40, w: kw - 0.28, h: 0.30,
      fontFace: FONT, fontSize: 9.4, bold: true, color: PDF.navy, valign: "middle", margin: 0,
    });
  }

  // Hero Headline & Subtitle on left if screenshot is provided, or full width if not
  const textW = shotName ? 6.95 : 12.1;
  slide.addText(richRuns(titleParts, { fontSize: shotName ? 31 : 35, color: PDF.navy, bold: true }), {
    x: 0.6, y: 1.88, w: textW, h: 1.48, margin: 0, valign: "top", breakLine: true,
  });
  slide.addText(subtitle, {
    x: 0.6, y: 3.42, w: textW, h: 0.72,
    fontFace: FONT, fontSize: 13, color: PDF.muted, margin: 0, valign: "top",
  });

  // 3 Highlight cards across left or full row
  if (highlights?.length) {
    const rowY = 4.30;
    const availW = shotName ? 6.95 : 12.13;
    const gap = 0.16;
    const cardW = (availW - gap * (highlights.length - 1)) / highlights.length;
    for (let i = 0; i < highlights.length; i++) {
      const h = highlights[i];
      const cx = 0.6 + i * (cardW + gap);
      const t = TONES[h.tone || "blue"];
      addCard(slide, { x: cx, y: rowY, w: cardW, h: 1.56, fill: t.fill, border: t.border, borderW: 1.2, radius: 0.14 });
      slide.addText(h.stat, {
        x: cx + 0.16, y: rowY + 0.16, w: cardW - 0.32, h: 0.46,
        fontFace: FONT, fontSize: 21, bold: true, color: t.accent, margin: 0,
      });
      slide.addText(h.label, {
        x: cx + 0.16, y: rowY + 0.64, w: cardW - 0.32, h: 0.30,
        fontFace: FONT, fontSize: 10.5, bold: true, color: PDF.navy, margin: 0,
      });
      slide.addText(h.desc, {
        x: cx + 0.16, y: rowY + 0.94, w: cardW - 0.32, h: 0.50,
        fontFace: FONT, fontSize: 9.2, color: PDF.muted, margin: 0, valign: "top",
      });
    }
  }

  // Bottom meta pills
  if (metaPills?.length) {
    const pillY = 6.08;
    let px = 0.6;
    for (const mp of metaPills) {
      const pw = Math.min(3.9, Math.max(1.85, mp.length * 0.088 + 0.36));
      addCard(slide, { x: px, y: pillY, w: pw, h: 0.42, fill: "F8FAFC", border: "CBD5E1", radius: 0.18 });
      slide.addText(mp, {
        x: px + 0.1, y: pillY + 0.04, w: pw - 0.2, h: 0.34,
        fontFace: FONT, fontSize: 9.2, bold: true, color: PDF.navy, align: "center", valign: "middle", margin: 0,
      });
      px += pw + 0.14;
    }
  }

  // Right preview screenshot frame
  if (shotName) {
    await addShotFrame(slide, {
      x: 7.82, y: 1.28, w: 4.95,
      shotName,
      label: shotCaption || "lekhaai.xyz",
      caption: "Live verified demo · PIN 2468 · Vijaya Precision Works",
      tone: "blue",
    });
  }
  return slide;
}

export async function addIconCard(slide, {
  x, y, w, h,
  tone = "blue",
  icon,
  stepNum,
  badge,
  title,
  metric,
  body,
  bullets,
}) {
  const t = TONES[tone] || TONES.blue;
  const isDark = tone === "navy";
  addCard(slide, { x, y, w, h, fill: t.fill, border: t.border, borderW: 1.2, radius: 0.14 });

  // Optional circular badge / icon top-left inside card
  let titleX = x + 0.18;
  let titleW = w - 0.36;
  const padTop = 0.15;

  if (stepNum || icon) {
    const d = 0.40;
    slide.addShape("ellipse", {
      x: x + 0.16, y: y + padTop, w: d, h: d,
      fill: { color: t.badge }, line: { type: "none" },
    });
    if (stepNum) {
      slide.addText(String(stepNum), {
        x: x + 0.16, y: y + padTop, w: d, h: d,
        fontFace: FONT, fontSize: 13, bold: true, color: PDF.white,
        align: "center", valign: "middle", margin: 0,
      });
    } else if (icon) {
      const img = await iconImg(icon, "FFFFFF", 128);
      slide.addImage({ data: img, x: x + 0.24, y: y + padTop + 0.08, w: 0.24, h: 0.24 });
    }
    titleX = x + 0.66;
    titleW = w - 0.84;
  }

  if (badge) {
    const bw = Math.min(1.65, Math.max(0.9, badge.length * 0.075 + 0.22));
    addCard(slide, {
      x: x + w - bw - 0.14, y: y + 0.14, w: bw, h: 0.26,
      fill: isDark ? "1E3A8A" : "FFFFFF", border: t.border, borderW: 0.8, radius: 0.12,
    });
    slide.addText(badge, {
      x: x + w - bw - 0.14, y: y + 0.14, w: bw, h: 0.26,
      fontFace: FONT, fontSize: 8.2, bold: true, color: isDark ? PDF.white : t.accent,
      align: "center", valign: "middle", margin: 0,
    });
    titleW = titleW - bw - 0.12;
  }

  slide.addText(title, {
    x: titleX, y: y + 0.14, w: Math.max(1.2, titleW), h: 0.38,
    fontFace: FONT, fontSize: 12.2, bold: true,
    color: isDark ? PDF.white : PDF.navy, valign: "middle", margin: 0,
  });

  let contentY = y + 0.60;
  if (metric) {
    slide.addText(metric, {
      x: x + 0.18, y: contentY, w: w - 0.36, h: 0.40,
      fontFace: FONT, fontSize: 20, bold: true, color: isDark ? PDF.markGold : t.accent, margin: 0,
    });
    contentY += 0.42;
  }

  const remH = Math.max(0.4, y + h - contentY - 0.12);
  if (body) {
    slide.addText(body, {
      x: x + 0.18, y: contentY, w: w - 0.36, h: remH,
      fontFace: FONT, fontSize: 10.2, color: isDark ? "E2E8F0" : PDF.ink,
      valign: "top", margin: 0,
    });
  } else if (bullets?.length) {
    const runs = bullets.flatMap((b, idx) => [
      {
        text: `${b}`,
        options: {
          fontFace: FONT,
          fontSize: 10.0,
          color: isDark ? "E2E8F0" : PDF.ink,
          bullet: { code: "2022" },
          paraSpaceAfter: idx === bullets.length - 1 ? 0 : 4,
        },
      },
    ]);
    slide.addText(runs, {
      x: x + 0.18, y: contentY, w: w - 0.36, h: remH,
      valign: "top", margin: 0,
    });
  }
}

export function addStyledTable(slide, { x, y, w, colW, headers, rows, headerFill = PDF.navy, fontSize = 9.8, rowH = 0.40 }) {
  const hdr = headers.map((h) => ({
    text: h,
    options: {
      fontFace: FONT, fontSize: fontSize + 0.2, bold: true, color: PDF.white,
      fill: { color: headerFill }, valign: "middle", margin: [4, 7, 4, 7],
    },
  }));
  const body = rows.map((r, rIdx) =>
    r.map((cell) => {
      const obj = typeof cell === "object" && cell !== null ? cell : { text: String(cell) };
      return {
        text: obj.text,
        options: {
          fontFace: FONT,
          fontSize,
          bold: obj.bold ?? false,
          color: obj.color || PDF.ink,
          fill: { color: obj.fill || (rIdx % 2 === 0 ? PDF.white : PDF.rowAlt) },
          valign: "middle",
          align: obj.align || "left",
          margin: [4, 7, 4, 7],
        },
      };
    })
  );
  slide.addTable([hdr, ...body], {
    x, y, w, colW,
    rowH: [rowH + 0.04, ...rows.map(() => rowH)],
    border: { type: "solid", color: PDF.line, pt: 0.75 },
  });
}

export async function addShotFrame(slide, { x, y, w, shotName, label, caption, tone = "slate" }) {
  const t = TONES[tone] || TONES.slate;
  const barH = 0.30;
  // All our Playwright/agent-browser screenshots are 1280x800 (ratio 1.6)
  const imgW = w - 0.14;
  const imgH = imgW / 1.6;
  const capH = caption ? 0.34 : 0.08;
  const totalH = barH + imgH + capH + 0.08;

  addCard(slide, { x, y, w, h: totalH, fill: PDF.white, border: t.border, borderW: 1.2, radius: 0.12 });
  slide.addShape("rect", {
    x: x + 0.02, y: y + 0.02, w: w - 0.04, h: barH,
    fill: { color: PDF.navy }, line: { type: "none" },
  });
  const dots = ["EF4444", "F59E0B", "10B981"];
  dots.forEach((dc, idx) => {
    slide.addShape("ellipse", {
      x: x + 0.14 + idx * 0.15, y: y + 0.11, w: 0.09, h: 0.09,
      fill: { color: dc }, line: { type: "none" },
    });
  });
  slide.addText(label || shotName, {
    x: x + 0.65, y: y + 0.04, w: w - 0.80, h: 0.24,
    fontFace: FONT, fontSize: 8.8, bold: true, color: "E2E8F0", valign: "middle", margin: 0,
  });

  const data = await shotImg(shotName);
  slide.addImage({ data, x: x + 0.07, y: y + barH + 0.05, w: imgW, h: imgH });

  if (caption) {
    slide.addText(caption, {
      x: x + 0.12, y: y + barH + imgH + 0.08, w: w - 0.24, h: 0.28,
      fontFace: FONT, fontSize: 8.8, bold: true, color: PDF.muted, align: "center", valign: "middle", margin: 0,
    });
  }
  return totalH;
}

export async function addCalloutStrip(slide, { x, y, w, h, tone = "gold", icon, title, text }) {
  const t = TONES[tone] || TONES.gold;
  const isDark = tone === "navy";
  addCard(slide, { x, y, w, h, fill: t.fill, border: t.border, borderW: 1.2, radius: 0.12 });
  let tx = x + 0.18;
  if (icon) {
    const img = await iconImg(icon, isDark ? "FFD84A" : t.accent, 128);
    slide.addImage({ data: img, x: x + 0.16, y: y + (h - 0.28) / 2, w: 0.28, h: 0.28 });
    tx = x + 0.54;
  }
  slide.addText(
    [
      { text: `${title}: `, options: { fontFace: FONT, fontSize: 10.5, bold: true, color: isDark ? PDF.markGold : PDF.navy } },
      { text, options: { fontFace: FONT, fontSize: 10.2, color: isDark ? "F1F5F9" : PDF.ink } },
    ],
    { x: tx, y: y + 0.05, w: w - (tx - x) - 0.16, h: h - 0.10, valign: "middle", margin: 0 }
  );
}

export async function addQrCard(slide, { x, y, w, h, url, title, subtitle, pinLabel }) {
  addCard(slide, { x, y, w, h, fill: PDF.white, border: "93C5FD", borderW: 1.4, radius: 0.14 });
  slide.addShape("rect", {
    x: x + 0.02, y: y + 0.02, w: w - 0.04, h: 0.42,
    fill: { color: PDF.navy }, line: { type: "none" },
  });
  slide.addText(title, {
    x: x + 0.14, y: y + 0.06, w: w - 0.28, h: 0.34,
    fontFace: FONT, fontSize: 11.5, bold: true, color: PDF.white, align: "center", valign: "middle", margin: 0,
  });
  const qrSize = Math.min(2.05, w - 0.7, h - 1.55);
  const qrData = await qrImg(url, `#${PDF.navy}`, "#FFFFFF");
  slide.addImage({
    data: qrData,
    x: x + (w - qrSize) / 2, y: y + 0.54, w: qrSize, h: qrSize,
  });
  slide.addText(subtitle, {
    x: x + 0.14, y: y + 0.60 + qrSize, w: w - 0.28, h: 0.46,
    fontFace: FONT, fontSize: 9.8, color: PDF.muted, align: "center", valign: "top", margin: 0,
  });
  if (pinLabel) {
    addCard(slide, { x: x + 0.24, y: y + h - 0.46, w: w - 0.48, h: 0.32, fill: "FFFBEB", border: "FCD34D", radius: 0.12 });
    slide.addText(pinLabel, {
      x: x + 0.28, y: y + h - 0.46, w: w - 0.56, h: 0.32,
      fontFace: FONT, fontSize: 9.2, bold: true, color: "92400E", align: "center", valign: "middle", margin: 0,
    });
  }
}

export async function finalizePdfDeck(pres, fileName, title) {
  const outPath = path.resolve("presentations", fileName);
  await pres.writeFile({ fileName: outPath });
  await applyTheme(outPath, {
    name: title,
    colors: {
      dk1: PDF.ink,
      lt1: PDF.bg,
      dk2: PDF.navy,
      lt2: "F8FAFC",
      accent1: PDF.navy,
      accent2: PDF.blue,
      accent3: PDF.crimson,
      accent4: PDF.mint,
      accent5: PDF.gold,
      accent6: "4F46E5",
      hlink: PDF.blue,
      folHlink: "475569",
    },
  });
  return outPath;
}
