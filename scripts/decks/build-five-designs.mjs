/**
 * Generates 5 completely distinct visual presentations covering the EXACT same
 * 11-slide hackathon-winning narrative (developer + CA judge tailored, zero raw routes/paths).
 *
 * Outputs in presentations/:
 *   1. 01_Original_Style_Deck.pptx             (Attached-PDF White + Purple Oval + Navy Serif + Pastel)
 *   2. 02_Highlighter_Brand_Deck.pptx          (Lekha Warm Paper + Forest Ink + Highlighter Yellow)
 *   3. 03_Executive_Navy_CA_Deck.pptx          (CA Boardroom Deep Navy + Ice Slate + Trust Emerald)
 *   4. 04_Swiss_Editorial_Minimal_Deck.pptx    (Swiss Editorial Pure White + Obsidian + Vermilion)
 *   5. 05_Midnight_Tech_Keynote_Deck.pptx      (Full Dark Obsidian Indigo + Electric Cyan + Gold)
 */
import path from "node:path";
import { mkdirSync } from "node:fs";
import {
  pptxgen, applyTheme, OUT_DIR,
  iconImg, shotImg, qrImg, addCard, addIconBadge, addPill,
} from "./shared.mjs";
import { SLIDE_CONTENT as C, assertCleanContent } from "./pitch-content.mjs";

const THEMES = [
  {
    id: "original",
    file: "01_Original_Style_Deck.pptx",
    name: "Lekha Original Classic",
    headFont: "Cambria",
    bodyFont: "Calibri",
    allDark: false,
    coverDark: false,
    accentSlidesDark: false,
    usePurpleHaloHeader: true,
    useLeftRails: false,
    useSwissRule: false,
    radius: 0.05,
    darkFrameDefault: false,
    bgLight: "FFFFFF",
    bgDark: "FFFFFF",
    cardLight: "F8FAFC",
    cardAlt1: "EEF5FB",
    cardAlt2: "F4F2FB",
    cardAlt3: "E8F8F0",
    cardAlt4: "FEF7E6",
    cardDark: "EEF5FB",
    surfaceBorder: "C7D7EA",
    surfaceBorderDark: "B8C7E0",
    inkLight: "1B365D",
    inkLight2: "334155",
    inkLight3: "64748B",
    inkDark: "1B365D",
    inkDark2: "334155",
    accent: "6D28D9",
    accentSoft: "F3EEFE",
    accentInk: "FFFFFF",
    primary: "1D4ED8",
    primarySoft: "E8F0FE",
    safe: "0A7A46",
    safeSoft: "E6F6EE",
    risk: "B91C1C",
    riskSoft: "FDECEC",
    amber: "9A5B00",
    amberSoft: "FEF4DB",
    footerLine: "2563EB",
    themeColors: {
      dk1: "1B365D", lt1: "FFFFFF", dk2: "334155", lt2: "F8FAFC",
      accent1: "6D28D9", accent2: "1D4ED8", accent3: "B91C1C", accent4: "0A7A46", accent5: "9A5B00", accent6: "475569",
      hlink: "1D4ED8", folHlink: "64748B",
    },
  },
  {
    id: "highlighter",
    file: "02_Highlighter_Brand_Deck.pptx",
    name: "Lekha Highlighter Brand",
    headFont: "Cambria",
    bodyFont: "Calibri",
    allDark: false,
    coverDark: true,
    accentSlidesDark: true,
    usePurpleHaloHeader: false,
    useLeftRails: false,
    useSwissRule: false,
    radius: 0.16,
    darkFrameDefault: false,
    bgLight: "F7F6F2",
    bgDark: "111512",
    cardLight: "FFFFFF",
    cardAlt1: "FFF8D9",
    cardAlt2: "EEF3FC",
    cardAlt3: "E4F5EC",
    cardAlt4: "FCE9E4",
    cardDark: "1B211D",
    surfaceBorder: "DFDDD4",
    surfaceBorderDark: "343D37",
    inkLight: "111512",
    inkLight2: "3D433F",
    inkLight3: "636A65",
    inkDark: "FFFFFF",
    inkDark2: "D2D6CF",
    accent: "FFD84A",
    accentSoft: "FFF3C2",
    accentInk: "111512",
    primary: "2350D8",
    primarySoft: "E5EBFC",
    safe: "0A7A46",
    safeSoft: "DDF3E6",
    risk: "C4361D",
    riskSoft: "FBE5DF",
    amber: "8F5600",
    amberSoft: "FCEDC9",
    footerLine: "DFDDD4",
    themeColors: {
      dk1: "111512", lt1: "F7F6F2", dk2: "3D433F", lt2: "FFFFFF",
      accent1: "FFD84A", accent2: "0A7A46", accent3: "C4361D", accent4: "2350D8", accent5: "8F5600", accent6: "2B322D",
      hlink: "2350D8", folHlink: "4D5450",
    },
  },
  {
    id: "navy_ca",
    file: "03_Executive_Navy_CA_Deck.pptx",
    name: "CA Boardroom Navy",
    headFont: "Georgia",
    bodyFont: "Calibri",
    allDark: false,
    coverDark: true,
    accentSlidesDark: true,
    usePurpleHaloHeader: false,
    useLeftRails: true,
    useSwissRule: false,
    radius: 0.04,
    darkFrameDefault: false,
    bgLight: "F3F6FB",
    bgDark: "0F1F3D",
    cardLight: "FFFFFF",
    cardAlt1: "EBF3FF",
    cardAlt2: "ECFDF5",
    cardAlt3: "F8FAFC",
    cardAlt4: "FEF2F2",
    cardDark: "162B52",
    surfaceBorder: "D0DCEB",
    surfaceBorderDark: "2D4A7C",
    inkLight: "0F1F3D",
    inkLight2: "334155",
    inkLight3: "64748B",
    inkDark: "FFFFFF",
    inkDark2: "CBD5E1",
    accent: "10B981",
    accentSoft: "D1FAE5",
    accentInk: "062E22",
    primary: "1D4ED8",
    primarySoft: "DBEAFE",
    safe: "047857",
    safeSoft: "D1FAE5",
    risk: "B91C1C",
    riskSoft: "FEE2E2",
    amber: "B45309",
    amberSoft: "FEF3C7",
    footerLine: "CBD5E1",
    themeColors: {
      dk1: "0F1F3D", lt1: "F3F6FB", dk2: "334155", lt2: "FFFFFF",
      accent1: "1D4ED8", accent2: "047857", accent3: "B91C1C", accent4: "B45309", accent5: "10B981", accent6: "475569",
      hlink: "1D4ED8", folHlink: "64748B",
    },
  },
  {
    id: "swiss_editorial",
    file: "04_Swiss_Editorial_Minimal_Deck.pptx",
    name: "Swiss Editorial Minimal",
    headFont: "Arial",
    bodyFont: "Calibri",
    allDark: false,
    coverDark: true,
    accentSlidesDark: false,
    usePurpleHaloHeader: false,
    useLeftRails: false,
    useSwissRule: true,
    radius: 0.02,
    darkFrameDefault: false,
    bgLight: "FFFFFF",
    bgDark: "111317",
    cardLight: "F6F7F8",
    cardAlt1: "F6F7F8",
    cardAlt2: "F6F7F8",
    cardAlt3: "F0FAF5",
    cardAlt4: "FFF1EE",
    cardDark: "1B1E25",
    surfaceBorder: "E2E4E8",
    surfaceBorderDark: "2E3440",
    inkLight: "111317",
    inkLight2: "3F444E",
    inkLight3: "6B7280",
    inkDark: "FFFFFF",
    inkDark2: "D1D5DB",
    accent: "E83D22",
    accentSoft: "FDEAE7",
    accentInk: "FFFFFF",
    primary: "111317",
    primarySoft: "EAECEF",
    safe: "0E7A4B",
    safeSoft: "E2F5EC",
    risk: "E83D22",
    riskSoft: "FDEAE7",
    amber: "9A5B00",
    amberSoft: "FEF3DC",
    footerLine: "E2E4E8",
    themeColors: {
      dk1: "111317", lt1: "FFFFFF", dk2: "3F444E", lt2: "F6F7F8",
      accent1: "E83D22", accent2: "111317", accent3: "0E7A4B", accent4: "9A5B00", accent5: "4B5563", accent6: "9CA3AF",
      hlink: "E83D22", folHlink: "6B7280",
    },
  },
  {
    id: "midnight_keynote",
    file: "05_Midnight_Tech_Keynote_Deck.pptx",
    name: "Midnight Tech Keynote",
    headFont: "Calibri",
    bodyFont: "Calibri",
    allDark: true,
    coverDark: true,
    accentSlidesDark: true,
    usePurpleHaloHeader: false,
    useLeftRails: false,
    useSwissRule: false,
    radius: 0.12,
    darkFrameDefault: true,
    bgLight: "090E1C",
    bgDark: "090E1C",
    cardLight: "131B33",
    cardAlt1: "162240",
    cardAlt2: "12263A",
    cardAlt3: "102928",
    cardAlt4: "2A1624",
    cardDark: "131B33",
    surfaceBorder: "26355E",
    surfaceBorderDark: "26355E",
    inkLight: "F8FAFC",
    inkLight2: "CBD5E1",
    inkLight3: "94A3B8",
    inkDark: "F8FAFC",
    inkDark2: "CBD5E1",
    accent: "38BDF8",
    accentSoft: "162D4C",
    accentInk: "071324",
    primary: "38BDF8",
    primarySoft: "162D4C",
    safe: "34D399",
    safeSoft: "11322B",
    risk: "FB7185",
    riskSoft: "3A1824",
    amber: "FBBF24",
    amberSoft: "362910",
    footerLine: "26355E",
    themeColors: {
      dk1: "F8FAFC", lt1: "090E1C", dk2: "CBD5E1", lt2: "131B33",
      accent1: "38BDF8", accent2: "34D399", accent3: "FB7185", accent4: "FBBF24", accent5: "818CF8", accent6: "1E293B",
      hlink: "38BDF8", folHlink: "94A3B8",
    },
  },
];

function isSlideDark(theme, kind = "content") {
  if (theme.allDark) return true;
  if (kind === "cover" && theme.coverDark) return true;
  if (kind === "accent" && theme.accentSlidesDark) return true;
  return false;
}

function addThemedFrame(slide, theme, opts) {
  const { x, y, w, h, fill, border, radius = theme.radius, railColor = null, topBarColor = null } = opts;
  addCard(slide, { x, y, w, h, fill, border, borderW: border ? 1 : 0, radius });
  if (railColor) {
    slide.addShape("rect", { x, y: y + 0.04, w: 0.075, h: h - 0.08, fill: { color: railColor }, line: { type: "none" } });
  }
  if (topBarColor) {
    slide.addShape("rect", { x: x + 0.04, y, w: w - 0.08, h: 0.06, fill: { color: topBarColor }, line: { type: "none" } });
  }
}

function addBrowserShot(slide, theme, { x, y, w, shotName, label, dark = false, caption = null }) {
  const chromeH = 0.25;
  const imgW = +(w - 0.08).toFixed(3);
  const imgH = +(imgW * 0.625).toFixed(3);
  const capH = caption ? 0.3 : 0;
  const totalH = chromeH + imgH + 0.04 + capH;

  const frameFill = dark ? theme.cardDark : "FFFFFF";
  const frameBorder = dark ? theme.surfaceBorderDark : theme.surfaceBorder;
  const barFill = dark ? theme.bgDark : (theme.allDark ? "1B2542" : "EEF1F5");

  addCard(slide, { x, y, w, h: totalH, fill: frameFill, border: frameBorder, borderW: 1.1, radius: Math.min(theme.radius + 0.04, 0.14) });
  addCard(slide, { x: x + 0.03, y: y + 0.03, w: w - 0.06, h: chromeH - 0.03, fill: barFill, border: null, radius: 0.05 });

  for (let i = 0; i < 3; i++) {
    const c = i === 0 ? "E15B44" : i === 1 ? "F2B705" : "1B9E5A";
    slide.addShape("ellipse", { x: x + 0.1 + i * 0.105, y: y + 0.095, w: 0.07, h: 0.07, fill: { color: c }, line: { type: "none" } });
  }
  slide.addText(label, {
    x: x + 0.45, y: y + 0.03, w: w - 0.56, h: chromeH - 0.03,
    isTextBox: true, margin: 0, align: "center", valign: "middle",
    fontFace: theme.bodyFont, fontSize: 8.4, bold: true,
    color: dark ? theme.accent : theme.inkLight2,
  });
  slide.addImage({ data: shotImg(shotName), x: x + 0.04, y: y + chromeH + 0.02, w: imgW, h: imgH });

  if (caption) {
    slide.addText(caption, {
      x: x + 0.08, y: y + chromeH + imgH + 0.03, w: w - 0.16, h: 0.24,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontFace: theme.bodyFont, fontSize: 9.2, bold: true,
      color: dark ? theme.inkDark : theme.inkLight,
    });
  }
  return totalH;
}

function addChrome(slide, theme, { kicker, title, dark, slideNum }) {
  slide.background = { color: dark ? theme.bgDark : theme.bgLight };

  if (theme.usePurpleHaloHeader) {
    // Signature top-left purple oval halo matching original attached PDF aesthetic
    slide.addShape("ellipse", {
      x: 0.34, y: 0.22, w: 1.75, h: 0.68,
      fill: { color: theme.accentSoft },
      line: { color: theme.accent, width: 1.5 },
    });
    slide.addText("Lekha.ai", {
      x: 0.38, y: 0.34, w: 1.67, h: 0.42,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontFace: theme.headFont, fontSize: 13.5, bold: true, color: theme.accent,
    });
    slide.addText(kicker, {
      x: 2.25, y: 0.24, w: 7.9, h: 0.22,
      isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.5, bold: true, charSpacing: 1.1, color: theme.risk,
    });
    slide.addText(title, {
      x: 2.25, y: 0.48, w: 8.6, h: 0.48,
      isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 19.5, bold: true, color: theme.inkLight,
    });
    slide.addText("TECH4BHARAT\nGAVS HACKATHON", {
      x: 11.0, y: 0.26, w: 1.78, h: 0.56,
      isTextBox: true, margin: 0, align: "right", valign: "middle",
      fontFace: theme.bodyFont, fontSize: 8.5, bold: true, color: theme.primary,
    });
    slide.addShape("line", { x: 0.58, y: 1.06, w: 12.17, h: 0, line: { color: theme.surfaceBorder, width: 0.75 } });
  } else {
    if (theme.useSwissRule) {
      slide.addShape("rect", { x: 0.58, y: 0.24, w: 0.7, h: 0.055, fill: { color: theme.accent }, line: { type: "none" } });
    }
    slide.addText(kicker, {
      x: 0.58, y: theme.useSwissRule ? 0.35 : 0.28, w: 10.2, h: 0.22,
      isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.6, bold: true, charSpacing: 1.3,
      color: dark ? theme.accent : (theme.useSwissRule ? theme.accent : theme.inkLight3),
    });
    slide.addText(title, {
      x: 0.58, y: theme.useSwissRule ? 0.58 : 0.52, w: 12.17, h: 0.54,
      isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 21.5, bold: true,
      color: dark ? theme.inkDark : theme.inkLight,
    });
  }

  // Footer
  slide.addShape("line", {
    x: 0.58, y: 7.05, w: 12.17, h: 0,
    line: { color: dark ? theme.surfaceBorderDark : theme.footerLine, width: theme.usePurpleHaloHeader ? 1.1 : 0.75 },
  });
  slide.addText(C.brand.tagline, {
    x: 0.58, y: 7.1, w: 10.0, h: 0.26,
    isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.2,
    color: theme.usePurpleHaloHeader ? theme.primary : (dark ? theme.inkDark2 : theme.inkLight3),
  });
  slide.addText(`${slideNum} / 11`, {
    x: 11.45, y: 7.1, w: 1.3, h: 0.26,
    isTextBox: true, margin: 0, align: "right", fontFace: theme.bodyFont, fontSize: 9.2, bold: true,
    color: dark ? theme.accent : theme.inkLight3,
  });
}

async function buildPresentation(theme) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Team wrapchiktech";
  pres.company = "Lekha.ai";
  pres.title = `Lekha.ai — ${theme.name}`;
  pres.theme = { headFontFace: theme.headFont, bodyFontFace: theme.bodyFont };

  // =========================================================================
  // SLIDE 1 — COVER
  // =========================================================================
  {
    const dark = isSlideDark(theme, "cover");
    const s = pres.addSlide();
    s.background = { color: dark ? theme.bgDark : theme.bgLight };
    s.addNotes(C.s1_cover.notes);

    if (theme.usePurpleHaloHeader) {
      s.addShape("ellipse", { x: 0.52, y: 0.42, w: 2.35, h: 0.92, fill: { color: theme.accentSoft }, line: { color: theme.accent, width: 1.8 } });
      s.addText("Lekha.ai", { x: 0.58, y: 0.58, w: 2.23, h: 0.58, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: theme.headFont, fontSize: 22, bold: true, color: theme.accent });
      s.addText(C.s1_cover.badge, { x: 3.15, y: 0.68, w: 5.5, h: 0.36, isTextBox: true, margin: 0, valign: "middle", fontFace: theme.bodyFont, fontSize: 10.5, bold: true, color: theme.primary });
    } else {
      addCard(s, { x: 0.58, y: 0.46, w: 0.44, h: 0.44, fill: theme.accent, border: null, radius: Math.min(theme.radius, 0.1) });
      s.addImage({ data: await iconImg("LuHighlighter", theme.accentInk), x: 0.68, y: 0.56, w: 0.24, h: 0.24 });
      s.addText(C.brand.name, { x: 1.12, y: 0.46, w: 1.35, h: 0.44, isTextBox: true, margin: 0, valign: "middle", fontFace: theme.headFont, fontSize: 20, bold: true, color: dark ? theme.inkDark : theme.inkLight });
      addPill(s, {
        x: 2.56, y: 0.51, w: 3.72, h: 0.34,
        text: C.s1_cover.badge,
        fill: dark ? theme.cardDark : theme.primarySoft,
        color: dark ? theme.accent : theme.primary,
        fontSize: 8.6,
        border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      });
    }

    s.addText(
      [
        { text: C.s1_cover.headlineA, options: { color: dark ? theme.inkDark : theme.inkLight, breakLine: true } },
        { text: C.s1_cover.headlineB, options: { color: theme.usePurpleHaloHeader ? theme.risk : theme.accent } },
      ],
      { x: 0.58, y: 1.52, w: 5.75, h: 1.55, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 33, bold: true }
    );
    s.addText(C.s1_cover.subtitle, {
      x: 0.58, y: 3.18, w: 5.65, h: 0.98,
      isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 13.2,
      color: dark ? theme.inkDark2 : theme.inkLight2,
    });

    addThemedFrame(s, theme, {
      x: 0.58, y: 4.3, w: 5.65, h: 0.62,
      fill: theme.accent, border: null,
    });
    s.addText(C.s1_cover.pillStrip, {
      x: 0.72, y: 4.35, w: 5.37, h: 0.52,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontFace: theme.bodyFont, fontSize: 11.2, bold: true, color: theme.accentInk,
    });

    C.s1_cover.metaChips.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const cx = 0.58 + col * 2.88, cy = 5.14 + row * 0.94;
      addThemedFrame(s, theme, {
        x: cx, y: cy, w: 2.74, h: 0.8,
        fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight),
        border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
        railColor: theme.useLeftRails ? theme.accent : null,
      });
      s.addText(k, { x: cx + 0.16, y: cy + 0.12, w: 2.42, h: 0.24, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.2, bold: true, color: dark ? theme.accent : theme.inkLight3 });
      s.addText(v, { x: cx + 0.16, y: cy + 0.38, w: 2.42, h: 0.34, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.6, bold: true, color: dark ? theme.inkDark : theme.inkLight });
    });

    addBrowserShot(s, theme, { x: 6.52, y: 0.54, w: 5.85, shotName: C.s1_cover.shots[0].shot, label: C.s1_cover.shots[0].label, dark });
    addBrowserShot(s, theme, { x: 7.2, y: 3.12, w: 5.55, shotName: C.s1_cover.shots[1].shot, label: C.s1_cover.shots[1].label, dark });
  }

  // =========================================================================
  // SLIDE 2 — THE PROBLEM
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s2_problem.kicker, title: C.s2_problem.title, dark, slideNum: 2 });
    s.addNotes(C.s2_problem.notes);

    const anchorFill = dark ? theme.cardDark : (theme.useSwissRule ? "111317" : (theme.usePurpleHaloHeader ? theme.cardAlt2 : "162235"));
    const anchorInk = dark || theme.useSwissRule || !theme.usePurpleHaloHeader ? "FFFFFF" : theme.inkLight;
    const anchorSub = dark || theme.useSwissRule || !theme.usePurpleHaloHeader ? "CBD5E1" : theme.inkLight2;
    const anchorNumCol = theme.usePurpleHaloHeader ? theme.risk : theme.accent;

    addThemedFrame(s, theme, {
      x: 0.58, y: 1.24, w: 4.3, h: 5.56,
      fill: anchorFill,
      border: theme.usePurpleHaloHeader ? theme.accent : (dark ? theme.surfaceBorderDark : null),
      railColor: theme.useLeftRails ? theme.accent : null,
      topBarColor: theme.allDark ? theme.amber : null,
    });
    s.addText("MONTHLY MSME EXPOSURE", { x: 0.88, y: 1.48, w: 3.7, h: 0.26, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10, bold: true, color: anchorNumCol });
    s.addText(C.s2_problem.anchorMetric, { x: 0.88, y: 1.84, w: 3.7, h: 0.82, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 42, bold: true, color: anchorNumCol });
    s.addText(C.s2_problem.anchorTitle, { x: 0.88, y: 2.74, w: 3.7, h: 0.36, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.2, bold: true, color: anchorInk });
    s.addText(C.s2_problem.anchorSub, { x: 0.88, y: 3.16, w: 3.7, h: 0.72, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.8, color: anchorSub });
    s.addShape("line", { x: 0.88, y: 4.02, w: 3.7, h: 0, line: { color: dark || !theme.usePurpleHaloHeader ? "374151" : theme.surfaceBorder, width: 0.75 } });

    C.s2_problem.subMetrics.forEach(([m, d], i) => {
      const sy = 4.2 + i * 0.82;
      s.addText(m, { x: 0.88, y: sy, w: 3.7, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 14, bold: true, color: anchorNumCol });
      s.addText(d, { x: 0.88, y: sy + 0.32, w: 3.7, h: 0.38, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.4, color: anchorSub });
    });

    C.s2_problem.risks.forEach(([num, head, desc], i) => {
      const ry = 1.24 + i * 1.12;
      const pillCol = i < 2 ? theme.risk : i === 2 ? theme.amber : theme.primary;
      if (theme.useSwissRule) {
        s.addText(`0${num}`, { x: 5.2, y: ry + 0.08, w: 0.55, h: 0.44, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 20, bold: true, color: pillCol });
      } else {
        s.addShape("ellipse", { x: 5.2, y: ry + 0.08, w: 0.44, h: 0.44, fill: { color: pillCol }, line: { type: "none" } });
        s.addText(num, { x: 5.2, y: ry + 0.08, w: 0.44, h: 0.44, isTextBox: true, margin: 0, align: "center", valign: "middle", fontFace: theme.bodyFont, fontSize: 13, bold: true, color: "FFFFFF" });
      }
      s.addText(head, { x: 5.82, y: ry + 0.04, w: 6.9, h: 0.32, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 13, bold: true, color: dark ? theme.inkDark : theme.inkLight });
      s.addText(desc, { x: 5.82, y: ry + 0.38, w: 6.9, h: 0.58, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 11, color: dark ? theme.inkDark2 : theme.inkLight2 });
      if (i < 4) s.addShape("line", { x: 5.82, y: ry + 1.04, w: 6.9, h: 0, line: { color: dark ? theme.surfaceBorderDark : theme.surfaceBorder, width: 0.65 } });
    });
  }

  // =========================================================================
  // SLIDE 3 — BEFORE vs AFTER PARADIGM SHIFT
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s3_shift.kicker, title: C.s3_shift.title, dark, slideNum: 3 });
    s.addNotes(C.s3_shift.notes);

    const xIcon = await iconImg("LuCircleX", theme.risk);
    const okIcon = await iconImg("LuCircleCheckBig", theme.safe);

    addThemedFrame(s, theme, {
      x: 0.58, y: 1.24, w: 5.85, h: 5.56,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt4 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.risk : null,
      topBarColor: theme.allDark ? theme.risk : null,
    });
    addCard(s, { x: 0.58, y: 1.24, w: 5.85, h: 0.62, fill: theme.riskSoft, border: null, radius: theme.radius });
    s.addText(C.s3_shift.leftTitle, { x: 0.8, y: 1.28, w: 5.4, h: 0.54, isTextBox: true, margin: 0, valign: "middle", fontFace: theme.bodyFont, fontSize: 13.8, bold: true, color: theme.risk });

    C.s3_shift.leftPoints.forEach(([t, d], i) => {
      const py = 2.1 + i * 1.16;
      s.addImage({ data: xIcon, x: 0.84, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 1.24, y: py, w: 4.95, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.2, bold: true, color: dark ? theme.inkDark : theme.inkLight });
      s.addText(d, { x: 1.24, y: py + 0.32, w: 4.95, h: 0.68, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.8, color: dark ? theme.inkDark2 : theme.inkLight2 });
    });

    const rightFill = dark ? theme.cardAlt2 : (theme.usePurpleHaloHeader ? theme.cardAlt3 : (theme.useSwissRule ? "111317" : theme.bgDark));
    const rightInk = !theme.usePurpleHaloHeader && !theme.allDark ? "FFFFFF" : (dark ? theme.inkDark : theme.inkLight);
    const rightSub = !theme.usePurpleHaloHeader && !theme.allDark ? "D1D5DB" : (dark ? theme.inkDark2 : theme.inkLight2);

    addThemedFrame(s, theme, {
      x: 6.9, y: 1.24, w: 5.85, h: 5.56,
      fill: rightFill,
      border: theme.usePurpleHaloHeader ? theme.safe : (dark ? theme.surfaceBorderDark : null),
      railColor: theme.useLeftRails ? theme.safe : null,
      topBarColor: theme.allDark ? theme.safe : null,
    });
    addCard(s, { x: 6.9, y: 1.24, w: 5.85, h: 0.62, fill: theme.safeSoft, border: null, radius: theme.radius });
    s.addText(C.s3_shift.rightTitle, { x: 7.12, y: 1.28, w: 5.4, h: 0.54, isTextBox: true, margin: 0, valign: "middle", fontFace: theme.bodyFont, fontSize: 13.8, bold: true, color: theme.safe });

    C.s3_shift.rightPoints.forEach(([t, d], i) => {
      const py = 2.1 + i * 1.16;
      s.addImage({ data: okIcon, x: 7.16, y: py + 0.04, w: 0.28, h: 0.28 });
      s.addText(t, { x: 7.56, y: py, w: 4.95, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.2, bold: true, color: rightInk });
      s.addText(d, { x: 7.56, y: py + 0.32, w: 4.95, h: 0.68, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.8, color: rightSub });
    });
  }

  // =========================================================================
  // SLIDE 4 — OVERALL COMPLIANCE + EMAIL INBOX
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s4_compliance.kicker, title: C.s4_compliance.title, dark, slideNum: 4 });
    s.addNotes(C.s4_compliance.notes);

    addThemedFrame(s, theme, {
      x: 0.58, y: 1.22, w: 6.0, h: 5.62,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.primary : null,
      topBarColor: theme.allDark ? theme.primary : null,
    });
    addBrowserShot(s, theme, { x: 0.74, y: 1.38, w: 5.68, shotName: C.s4_compliance.leftShot, label: C.s4_compliance.leftLabel, dark });
    s.addText(C.s4_compliance.leftTitle, { x: 0.82, y: 5.34, w: 5.52, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.6, bold: true, color: dark ? theme.accent : theme.primary });
    s.addText(C.s4_compliance.leftDesc, { x: 0.82, y: 5.66, w: 5.52, h: 1.02, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.6, color: dark ? theme.inkDark2 : theme.inkLight2 });

    addThemedFrame(s, theme, {
      x: 6.75, y: 1.22, w: 6.0, h: 5.62,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt2 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.safe : null,
      topBarColor: theme.allDark ? theme.safe : null,
    });
    addBrowserShot(s, theme, { x: 6.91, y: 1.38, w: 5.68, shotName: C.s4_compliance.rightShot, label: C.s4_compliance.rightLabel, dark });
    s.addText(C.s4_compliance.rightTitle, { x: 6.99, y: 5.34, w: 5.52, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.6, bold: true, color: dark ? theme.safe : theme.primary });
    s.addText(C.s4_compliance.rightDesc, { x: 6.99, y: 5.66, w: 5.52, h: 1.02, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.6, color: dark ? theme.inkDark2 : theme.inkLight2 });
  }

  // =========================================================================
  // SLIDE 5 — CREDIT GUARD + TRUCK SHIELD
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s5_protection.kicker, title: C.s5_protection.title, dark, slideNum: 5 });
    s.addNotes(C.s5_protection.notes);

    addThemedFrame(s, theme, {
      x: 0.58, y: 1.22, w: 6.0, h: 5.62,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt3 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.safe : null,
      topBarColor: theme.allDark ? theme.safe : null,
    });
    addBrowserShot(s, theme, { x: 0.74, y: 1.38, w: 5.68, shotName: C.s5_protection.leftShot, label: C.s5_protection.leftLabel, dark });
    s.addText(C.s5_protection.leftTitle, { x: 0.82, y: 5.34, w: 5.52, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.6, bold: true, color: theme.safe });
    s.addText(C.s5_protection.leftDesc, { x: 0.82, y: 5.66, w: 5.52, h: 1.02, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.6, color: dark ? theme.inkDark2 : theme.inkLight2 });

    addThemedFrame(s, theme, {
      x: 6.75, y: 1.22, w: 6.0, h: 5.62,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt4 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.risk : null,
      topBarColor: theme.allDark ? theme.amber : null,
    });
    addBrowserShot(s, theme, { x: 6.91, y: 1.38, w: 5.68, shotName: C.s5_protection.rightShot, label: C.s5_protection.rightLabel, dark });
    s.addText(C.s5_protection.rightTitle, { x: 6.99, y: 5.34, w: 5.52, h: 0.3, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12.6, bold: true, color: theme.risk });
    s.addText(C.s5_protection.rightDesc, { x: 6.99, y: 5.66, w: 5.52, h: 1.02, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.6, color: dark ? theme.inkDark2 : theme.inkLight2 });
  }

  // =========================================================================
  // SLIDE 6 — ROLE-DISTINCT WORKSPACES (OWNER, CA, JANAI)
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s6_roles.kicker, title: C.s6_roles.title, dark, slideNum: 6 });
    s.addNotes(C.s6_roles.notes);

    const cardBgs = [theme.cardAlt4, theme.cardAlt1, theme.cardAlt3];
    const pillBgs = [theme.amberSoft, theme.primarySoft, theme.safeSoft];
    const pillFgs = [theme.amber, theme.primary, theme.safe];

    C.s6_roles.cards.forEach((rc, i) => {
      const rx = 0.58 + i * 4.14;
      addThemedFrame(s, theme, {
        x: rx, y: 1.24, w: 3.89, h: 5.58,
        fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? cardBgs[i] : theme.cardLight),
        border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
        railColor: theme.useLeftRails ? pillFgs[i] : null,
        topBarColor: theme.allDark ? pillFgs[i] : null,
      });
      addBrowserShot(s, theme, { x: rx + 0.14, y: 1.4, w: 3.61, shotName: rc.shot, label: rc.label, dark });
      addPill(s, { x: rx + 0.18, y: 4.12, w: 2.55, h: 0.3, text: rc.badge, fill: pillBgs[i], color: pillFgs[i], fontSize: 8.6 });
      s.addText(rc.title, { x: rx + 0.18, y: 4.54, w: 3.53, h: 0.34, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 14, bold: true, color: dark ? theme.inkDark : theme.inkLight });
      s.addText(rc.desc, { x: rx + 0.18, y: 4.96, w: 3.53, h: 1.65, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.8, color: dark ? theme.inkDark2 : theme.inkLight2 });
    });
  }

  // =========================================================================
  // SLIDE 7 — DEV ARCHITECTURE + FSSAI ROUTING + PIN RETURN
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s7_dev_architecture.kicker, title: C.s7_dev_architecture.title, dark, slideNum: 7 });
    s.addNotes(C.s7_dev_architecture.notes);

    C.s7_dev_architecture.pillars.forEach(([pt, pd], i) => {
      const py = 1.24 + i * 1.42;
      addThemedFrame(s, theme, {
        x: 0.58, y: py, w: 6.15, h: 1.28,
        fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight),
        border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
        railColor: theme.useLeftRails ? theme.primary : null,
        topBarColor: theme.allDark ? theme.primary : null,
      });
      s.addText(pt, { x: 0.78, y: py + 0.14, w: 5.75, h: 0.28, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 12, bold: true, color: dark ? theme.accent : theme.primary });
      s.addText(pd, { x: 0.78, y: py + 0.44, w: 5.75, h: 0.74, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.2, color: dark ? theme.inkDark2 : theme.inkLight2 });
    });

    addBrowserShot(s, theme, { x: 6.95, y: 1.24, w: 5.8, shotName: C.s7_dev_architecture.rightShot, label: C.s7_dev_architecture.rightLabel, dark });

    addThemedFrame(s, theme, {
      x: 6.95, y: 5.26, w: 5.8, h: 1.56,
      fill: dark ? theme.cardAlt3 : (theme.usePurpleHaloHeader ? theme.cardAlt3 : theme.cardLight),
      border: theme.safe,
      railColor: theme.useLeftRails ? theme.safe : null,
    });
    s.addText(C.s7_dev_architecture.chatProofTitle, { x: 7.14, y: 5.38, w: 5.42, h: 0.26, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 10.8, bold: true, color: theme.safe });
    s.addText(C.s7_dev_architecture.chatBefore, { x: 7.14, y: 5.68, w: 5.42, h: 0.38, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.8, color: theme.risk });
    s.addText(C.s7_dev_architecture.chatAfter, { x: 7.14, y: 6.1, w: 5.42, h: 0.62, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.8, bold: true, color: dark ? theme.inkDark : theme.inkLight });
  }

  // =========================================================================
  // SLIDE 8 — COMPETITIVE MOAT MATRIX
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s8_competition.kicker, title: C.s8_competition.title, dark, slideNum: 8 });
    s.addNotes(C.s8_competition.notes);

    const headBg = theme.usePurpleHaloHeader ? theme.primary : (dark ? theme.cardAlt1 : theme.inkLight);
    const lekhaColBg = dark ? theme.safeSoft : theme.safeSoft;
    const altRowBg = dark ? theme.cardDark : (theme.usePurpleHaloHeader ? "F9FBFD" : theme.cardLight);
    const baseRowBg = dark ? theme.bgDark : "FFFFFF";

    const rows = [
      C.s8_competition.headers.map((h, ci) => ({
        text: h,
        options: {
          fill: { color: ci === 1 ? theme.accent : headBg },
          color: ci === 1 ? theme.accentInk : "FFFFFF",
          bold: true,
          fontSize: 11.2,
          align: ci === 0 ? "left" : "center",
          valign: "middle",
        },
      })),
      ...C.s8_competition.rows.map((row, rIdx) =>
        row.map((cell, ci) => {
          const isOk = cell.startsWith("✓");
          const isBad = cell.startsWith("✗");
          return {
            text: cell,
            options: {
              fill: { color: ci === 1 ? lekhaColBg : rIdx % 2 === 0 ? baseRowBg : altRowBg },
              color: ci === 1 ? theme.safe : isBad ? theme.risk : isOk ? theme.safe : (dark ? theme.inkDark2 : theme.inkLight2),
              bold: ci <= 1,
              fontSize: 10.6,
              align: ci === 0 ? "left" : "center",
              valign: "middle",
            },
          };
        })
      ),
    ];

    s.addTable(rows, {
      x: 0.58, y: 1.24, w: 12.17,
      colW: [3.95, 2.27, 1.98, 1.98, 1.99],
      rowH: [0.54, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56, 0.56],
      border: { type: "solid", color: dark ? theme.surfaceBorderDark : theme.surfaceBorder, pt: 0.75 },
    });

    addThemedFrame(s, theme, {
      x: 0.58, y: 5.9, w: 12.17, h: 0.92,
      fill: dark ? theme.cardDark : theme.accentSoft,
      border: theme.accent,
      railColor: theme.useLeftRails ? theme.accent : null,
    });
    s.addText(C.s8_competition.bottomTakeaway, {
      x: 0.84, y: 6.0, w: 11.65, h: 0.72,
      isTextBox: true, margin: 0, valign: "middle",
      fontFace: theme.bodyFont, fontSize: 12, bold: true, color: dark ? theme.inkDark : theme.inkLight,
    });
  }

  // =========================================================================
  // SLIDE 9 — MARKET, PRICING & UNIT ECONOMICS
  // =========================================================================
  {
    const dark = isSlideDark(theme, "accent");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s9_business.kicker, title: C.s9_business.title, dark, slideNum: 9 });
    s.addNotes(C.s9_business.notes);

    // Column 1: TAM/SAM/SOM Funnel
    C.s9_business.funnel.forEach(([tag, val, desc], i) => {
      const fy = 1.24 + i * 1.32;
      const isHighlight = i === 2;
      addThemedFrame(s, theme, {
        x: 0.58, y: fy, w: 3.9, h: 1.18,
        fill: isHighlight ? theme.accent : (dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight)),
        border: isHighlight ? null : (dark ? theme.surfaceBorderDark : theme.surfaceBorder),
        railColor: theme.useLeftRails && !isHighlight ? theme.primary : null,
      });
      s.addText(tag, { x: 0.78, y: fy + 0.1, w: 3.5, h: 0.22, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.2, bold: true, color: isHighlight ? theme.accentInk : (dark ? theme.accent : theme.primary) });
      s.addText(val, { x: 0.78, y: fy + 0.34, w: 3.5, h: 0.32, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 14, bold: true, color: isHighlight ? theme.accentInk : (dark ? theme.inkDark : theme.inkLight) });
      s.addText(desc, { x: 0.78, y: fy + 0.68, w: 3.5, h: 0.44, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.5, color: isHighlight ? theme.accentInk : (dark ? theme.inkDark2 : theme.inkLight2) });
    });

    // Column 2: 3 Pricing Tiers
    C.s9_business.tiers.forEach(([name, price, desc], i) => {
      const ty = 1.24 + i * 1.32;
      const isPopular = i === 1;
      addThemedFrame(s, theme, {
        x: 4.72, y: ty, w: 3.7, h: 1.18,
        fill: isPopular ? theme.accentSoft : (dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt3 : theme.cardLight)),
        border: isPopular ? theme.accent : (dark ? theme.surfaceBorderDark : theme.surfaceBorder),
        railColor: theme.useLeftRails ? (isPopular ? theme.accent : theme.safe) : null,
      });
      s.addText(name, { x: 4.92, y: ty + 0.1, w: 3.3, h: 0.22, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.6, bold: true, color: isPopular ? (dark ? theme.inkLight : theme.inkLight) : (dark ? theme.inkDark2 : theme.inkLight3) });
      s.addText(price, { x: 4.92, y: ty + 0.34, w: 3.3, h: 0.34, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 15.5, bold: true, color: isPopular ? (theme.usePurpleHaloHeader ? theme.risk : theme.inkLight) : (dark ? theme.accent : theme.primary) });
      s.addText(desc, { x: 4.92, y: ty + 0.7, w: 3.3, h: 0.42, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.4, color: isPopular ? "1F2937" : (dark ? theme.inkDark2 : theme.inkLight2) });
    });

    // Column 3: Unit Economics Chart
    addThemedFrame(s, theme, {
      x: 8.66, y: 1.24, w: 4.09, h: 3.82,
      fill: dark ? theme.cardDark : "FFFFFF",
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
    });
    s.addChart("bar", [{ name: "₹/Month", labels: C.s9_business.chart.cats, values: C.s9_business.chart.vals }], {
      x: 8.78, y: 1.36, w: 3.85, h: 3.55,
      barDir: "col",
      chartColors: [theme.primary, theme.risk, theme.amber, theme.safe],
      showLegend: false,
      showTitle: true,
      title: C.s9_business.chart.title,
      titleFontSize: 10.5,
      titleColor: dark ? theme.inkDark : theme.inkLight,
      showValue: true,
      dataLabelPosition: "outEnd",
      dataLabelFontSize: 9.5,
      dataLabelColor: dark ? theme.inkDark : theme.inkLight,
      catAxisLabelColor: dark ? theme.inkDark2 : theme.inkLight2,
      catAxisLabelFontSize: 9.2,
      valAxisHidden: true,
      valGridLine: { style: "none" },
    });

    // Bottom Transparency Banner
    addThemedFrame(s, theme, {
      x: 0.58, y: 5.26, w: 12.17, h: 1.54,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt4 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.safe : null,
    });
    s.addText(C.s9_business.honestyNote, {
      x: 0.84, y: 5.42, w: 11.65, h: 1.22,
      isTextBox: true, margin: 0, valign: "middle",
      fontFace: theme.bodyFont, fontSize: 11.4, bold: true, color: dark ? theme.inkDark2 : theme.inkLight2,
    });
  }

  // =========================================================================
  // SLIDE 10 — VERIFIED BENCHMARKS & QA PYRAMID
  // =========================================================================
  {
    const dark = isSlideDark(theme, "content");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s10_proof.kicker, title: C.s10_proof.title, dark, slideNum: 10 });
    s.addNotes(C.s10_proof.notes);

    addThemedFrame(s, theme, {
      x: 0.58, y: 1.24, w: 5.8, h: 5.56,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
      railColor: theme.useLeftRails ? theme.primary : null,
    });
    addBrowserShot(s, theme, { x: 0.74, y: 1.4, w: 5.48, shotName: C.s10_proof.leftShot, label: C.s10_proof.leftLabel, dark });
    s.addText("Every figure comes strictly from persisted unit, E2E & AI benchmark runs.", {
      x: 0.82, y: 5.42, w: 5.32, h: 1.0,
      isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 11.4, bold: true, color: dark ? theme.accent : theme.primary,
    });

    addThemedFrame(s, theme, {
      x: 6.62, y: 1.24, w: 6.13, h: 2.9,
      fill: dark ? theme.cardDark : "FFFFFF",
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
    });
    s.addChart("bar", [{ name: "Hours/Month", labels: C.s10_proof.chart.cats, values: C.s10_proof.chart.vals }], {
      x: 6.76, y: 1.34, w: 5.85, h: 2.7,
      barDir: "bar",
      chartColors: [theme.risk, theme.safe],
      showLegend: false,
      showTitle: true,
      title: C.s10_proof.chart.title,
      titleFontSize: 10.8,
      titleColor: dark ? theme.inkDark : theme.inkLight,
      showValue: true,
      dataLabelPosition: "outEnd",
      dataLabelFontSize: 10.5,
      dataLabelColor: dark ? theme.inkDark : theme.inkLight,
      catAxisLabelColor: dark ? theme.inkDark2 : theme.inkLight,
      catAxisLabelFontSize: 10.5,
      valAxisHidden: true,
      valGridLine: { style: "none" },
    });

    C.s10_proof.metrics.forEach(([m, d], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const bx = 6.62 + col * 3.12, by = 4.32 + row * 1.28;
      const mc = i === 0 ? theme.safe : i === 1 ? theme.primary : i === 2 ? theme.amber : (dark ? theme.accent : theme.inkLight);
      addThemedFrame(s, theme, {
        x: bx, y: by, w: 2.98, h: 1.15,
        fill: dark ? theme.cardDark : "FFFFFF",
        border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
        railColor: theme.useLeftRails ? mc : null,
      });
      s.addText(m, { x: bx + 0.16, y: by + 0.14, w: 2.66, h: 0.34, isTextBox: true, margin: 0, fontFace: theme.headFont, fontSize: 15, bold: true, color: mc });
      s.addText(d, { x: bx + 0.16, y: by + 0.52, w: 2.66, h: 0.54, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 9.6, color: dark ? theme.inkDark2 : theme.inkLight2 });
    });
  }

  // =========================================================================
  // SLIDE 11 — LIVE DEMO & JUDGE ACCESS QR
  // =========================================================================
  {
    const dark = isSlideDark(theme, "accent");
    const s = pres.addSlide();
    addChrome(s, theme, { kicker: C.s11_close.kicker, title: C.s11_close.title, dark, slideNum: 11 });
    s.addNotes(C.s11_close.notes);

    addBrowserShot(s, theme, { x: 0.58, y: 1.24, w: 7.7, shotName: C.s11_close.leftShot, label: C.s11_close.leftLabel, dark });

    addThemedFrame(s, theme, {
      x: 0.58, y: 6.32, w: 7.7, h: 0.56,
      fill: dark ? theme.cardDark : (theme.usePurpleHaloHeader ? theme.cardAlt1 : theme.cardLight),
      border: dark ? theme.surfaceBorderDark : theme.surfaceBorder,
    });
    s.addText("Demo Access PINs: Shop Owner PIN 1234  ·  JanAI Kiosk PIN 2468  ·  EN / HI / KN", {
      x: 0.78, y: 6.38, w: 7.3, h: 0.44,
      isTextBox: true, margin: 0, valign: "middle", align: "center",
      fontFace: theme.bodyFont, fontSize: 11, bold: true, color: dark ? theme.accent : theme.primary,
    });

    addThemedFrame(s, theme, {
      x: 8.58, y: 1.24, w: 4.17, h: 5.64,
      fill: "FFFFFF",
      border: dark ? null : theme.surfaceBorder,
      radius: Math.max(theme.radius, 0.1),
    });
    addCard(s, { x: 8.58, y: 1.24, w: 4.17, h: 0.64, fill: theme.accent, border: null, radius: Math.max(theme.radius, 0.1) });
    s.addText(C.s11_close.qrCardTitle, {
      x: 8.75, y: 1.28, w: 3.83, h: 0.56,
      isTextBox: true, margin: 0, align: "center", valign: "middle",
      fontFace: theme.headFont, fontSize: 16.5, bold: true, color: theme.accentInk,
    });

    s.addImage({ data: await qrImg(C.brand.qrUrl), x: 9.28, y: 2.04, w: 2.76, h: 2.76 });
    s.addText(C.brand.urlDisplay, {
      x: 8.75, y: 4.92, w: 3.83, h: 0.34,
      isTextBox: true, margin: 0, align: "center",
      fontFace: "Courier New", fontSize: 13.5, bold: true, color: theme.primary,
    });
    s.addText(C.s11_close.qrFooter, {
      x: 8.75, y: 5.28, w: 3.83, h: 0.42,
      isTextBox: true, margin: 0, align: "center",
      fontFace: theme.bodyFont, fontSize: 10.5, bold: true, color: "334155",
    });
    s.addText(
      C.s11_close.judgePrompts.slice(0, 2).map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < 1, paraSpaceAfter: 4 } })),
      { x: 8.78, y: 5.76, w: 3.78, h: 1.0, isTextBox: true, margin: 0, fontFace: theme.bodyFont, fontSize: 8.8, color: "475569" }
    );
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.resolve(OUT_DIR, theme.file);
  await pres.writeFile({ fileName: outPath });
  await applyTheme(outPath, { name: theme.name, headFontFace: theme.headFont, bodyFontFace: theme.bodyFont, colors: theme.themeColors });
  console.log(`Built ${outPath}`);
}

async function main() {
  assertCleanContent();
  for (const theme of THEMES) {
    await buildPresentation(theme);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
