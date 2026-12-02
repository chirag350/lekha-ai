---
name: Lekha.ai
description: Your GST clerk on WhatsApp — money first, in plain words, in English, हिन्दी and ಕನ್ನಡ.
colors:
  counter-grey: "#eff1ec"
  counter-grey-deep: "#e3e7df"
  standee-white: "#ffffff"
  ink: "#121a3d"
  ink-2: "#3d4466"
  ink-3: "#5c6380"
  band: "#16235f"
  band-deep: "#0d1747"
  band-2: "#2a3a85"
  band-ink: "#f3f5ff"
  safe: "#0a7342"
  safe-soft: "#dcf1e5"
  risk: "#c2321c"
  risk-soft: "#fbe4df"
  amber: "#9a5b00"
  amber-bright: "#f2a900"
  amber-soft: "#fcedc9"
  blue: "#2147c2"
  blue-soft: "#e3e9fb"
  sim: "#4a5170"
  line: "#d9ddd3"
  line-strong: "#c3c8bc"
  whatsapp: "#128c4a"
  whatsapp-deep: "#0d6b47"
typography:
  display:
    fontFamily: "Geist, Noto Sans Devanagari, Noto Sans Kannada, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 7vw, 5.6rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Geist, Noto Sans Devanagari, Noto Sans Kannada, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  amount:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum, lnum"
  body:
    fontFamily: "Geist, Noto Sans Devanagari, Noto Sans Kannada, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Geist, Noto Sans Devanagari, Noto Sans Kannada, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.92em"
    fontWeight: 400
rounded:
  chip: "9999px"
  control: "12px"
  card: "14px"
  standee: "16px"
spacing:
  gutter-mobile: "16px"
  gutter: "24px"
  card-pad: "20px"
  section: "128px"
components:
  button-primary:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-ink}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.band-2}"
  button-ghost:
    backgroundColor: "{colors.standee-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  button-approve:
    backgroundColor: "{colors.safe}"
    textColor: "{colors.standee-white}"
    rounded: "{rounded.control}"
    height: "44px"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.standee-white}"
    rounded: "{rounded.control}"
    height: "52px"
  chip-safe:
    backgroundColor: "{colors.safe-soft}"
    textColor: "{colors.safe}"
    rounded: "{rounded.chip}"
  chip-risk:
    backgroundColor: "{colors.risk-soft}"
    textColor: "{colors.risk}"
    rounded: "{rounded.chip}"
  chip-amber:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber}"
    rounded: "{rounded.chip}"
  card:
    backgroundColor: "{colors.standee-white}"
    rounded: "{rounded.card}"
    padding: "20px"
  standee-band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-ink}"
    padding: "10px 16px"
---

# Design System: Lekha.ai

## Overview

**Creative North Star: "The Counter Standee"**

Every Indian shop counter has a white standee with a deep header band and a speaker box that says the rupees out loud. Lekha speaks the same way: one big rupee amount, one plain state, said in the owner's language. The landing page sells (Persuade). The owner app, the accountant console, JanAI and the driver link are working tools (Operate). Both use the same tokens and differ only in how loud they are.

The system is light-only and flat. The use scene is a shop counter in daylight, on a cheap Android phone, and a judge's laptop. Structure comes from white cards on counter-grey, and the deep ink band marks what is official. Each colour has exactly one job. Rubber stamps, ledger paper, tilted state graphics and "thump" animations were the old look, and the redesign rejects them.

**Key Characteristics:**
- The rupee amount is the headline of every card (`.amount`, tabular, Indian lakh grouping).
- The standee band (deep ink header) heads every official card: Credit Guard, e-way bill, return, the month summary, earnings, the QR standee.
- State is a small chip with a dot or a tick and a plain word. Colour is never the only signal.
- IDs, GSTINs, bill numbers and refs are set in Geist Mono, like a transaction ID on a payment receipt.
- WhatsApp green appears only inside the hero phone and on "Say hi on WhatsApp" buttons. Lekha's own chat (the Try-it panel, Ask Lekha) uses band and white.

## Colors

Restrained on Operate surfaces and committed on the landing page, where full-bleed band sections (problem, agents, final call) own whole screens.

### Primary
- **Standee Band** (`#16235f`): the header band, primary buttons, active nav, the user's own chat messages, dark landing sections. Hover and lighter steps use `#2a3a85`.

### Neutral
- **Counter Grey** (`#eff1ec`): the page ground everywhere. `#e3e7df` is the second neutral for quiet fills and skeletons.
- **Standee White** (`#ffffff`): cards and panels.
- **Ink** (`#121a3d` / `#3d4466` / `#5c6380`): text from primary down to tertiary. Tertiary passes AA on both grounds.
- **Line** (`#d9ddd3` / `#c3c8bc`): dividers, and borders on ghost controls.

### State (one job each)
- **Safe** `#0a7342` on `#dcf1e5`: safe, filed, approve and file, money earned.
- **Risk** `#c2321c` on `#fbe4df`: at risk, not filed, rupees lost. On band backgrounds, risk amounts lighten to `#ff8a73`.
- **Amber** `#9a5b00` text, `#f2a900` dots, on `#fcedc9`: needs you, reading, waiting, demo data.
- **Blue** `#2147c2` on `#e3e9fb`: links, focus ring, draft, sale bills, the selected row.
- **Sim** `#4a5170`: only the dashed "SIMULATED MOCK GST PORTAL" badge.

**The One Job Rule.** Green never decorates, red never warns about anything but money or a deadline, and amber always means a person is needed.

## Typography

**Faces:** Geist sets Latin text and all numerals. Noto Sans Devanagari and Noto Sans Kannada set Hindi and Kannada, the same scripts the PDF exports use. Geist Mono sets IDs. One stack serves every script, so a language switch never changes the layout.

- **Display** (600, -0.035em, 1.02): landing headings only. Under hi/kn the line height opens to 1.3 and tracking returns to 0.
- **Headline** (500, -0.02em): page titles in the app (1.75–2rem fixed) and section subheads.
- **Amount** (600, -0.03em, tabular): every rupee figure. Indian grouping (₹1,13,280) in every language, including React Bits CountUp, which was changed to lakh grouping.
- **Body** (17px / 1.55, 1.7 for hi/kn): prose at a 65ch measure or less.
- **Label** (13px, 500, ink-3): field labels and column heads. Sentence case, never tracked caps.
- **Mono**: bill numbers, GSTINs, vehicle numbers, simulated refs.

## Layout

- Container `max-w-7xl` (landing) and `max-w-6xl` (app). Gutters are 16px on phones and 24px from `sm`.
- Landing sections are 96–128px tall in padding, one idea per screen. Text and product alternate on a 12-column grid (5/7 split), and the dense and quiet sections alternate.
- The app shell is a 264px sticky sidebar on `lg`. Below that it becomes a top bar plus a 5-tab bottom bar with the "Ask Lekha" button floating above it.
- Every interactive target is at least 44px tall (40px for secondary chips inside cards).
- Lists follow the label grid: party, number and date on the left, rupees on the right, the state chip last.

## Elevation & Depth

The system is flat. Cards use a 1px `line` border with no shadow in the app. On the landing page, product cards (Credit Guard, the return, the standee) lift with `--shadow` / `--shadow-lg` (offset plus soft blur) because they read as objects on the counter. A card declares a border or a shadow, never both. Linked cards and rows lift 2px on hover.

## Shapes

Cards 14px, the standee and landing product cards 16px, buttons and inputs 12px. Chips are the only pills. Language tabs are a pill segmented control. The number plate keeps its real form: a white plate with a blue IND strip.

## Components

- **Standee card** (`src/components/marketing/Standee.tsx`, app home month summary): a band header with the title, a big amount, a state chip and a mono ref line. On the landing page it carries the speaker wave and counts up with React Bits CountUp when the bill resolves.
- **Chip** (`Chip` in `src/components/brand.tsx`): `safe | risk | amber | ink | blue`. Safe shows a tick; the rest show a dot. Always a word, never colour alone.
- **SimBadge**: a dashed sim-coloured outline in mono, with the exact words "SIMULATED MOCK GST PORTAL" in every language.
- **Buttons** (`btn` in `src/components/app/ui.tsx`): `ink` (band), `ghost`, `safe`, `risk`. Each steps up 1px on hover and scales to 0.97 on press (`.press`).
- **Panel**: a white card with an optional 48px title row and a hairline divider.
- **Lekha chat** (`src/components/chat/Chat.tsx`): a band header with a status chip. Lekha's messages are bordered white cards next to the mark; the user's messages are band-filled. Reply buttons are real buttons: the first is primary, the rest are ghost. There are no WhatsApp bubbles, tails or green.
- **Language switch**: a pill segmented control with a sliding band pill (one `layoutId` per instance).

## Do's and Don'ts

- **Do** lead every card with the rupee amount, and say what it means in a chip.
- **Do** set IDs in mono and amounts in `.amount`.
- **Do** translate every visible word. Proper names, form names (GSTR-3B, DRC-01C), and the SIMULATED badge are the only fixed strings.
- **Do** keep motion to state changes. The two authored moments are the standee count-up in the hero and the final heading blurring in, which is plain text until it is on screen.
- **Don't** bring back rubber stamps, tilted labels, ledger rules, red cloth or thump animations.
- **Don't** imitate WhatsApp outside the hero phone.
- **Don't** use violet, gradient text, glass, eyebrow labels above headings, or emoji as icons.
- **Don't** hide content behind entrance animations: everything is visible without JS and under reduced motion.
