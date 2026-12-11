---
name: Lekha.ai
description: Bills, taxes and deadlines — money first, in plain words, in English, हिन्दी and ಕನ್ನಡ.
colors:
  counter-grey: "#f7f6f2"
  counter-grey-deep: "#eceae3"
  standee-white: "#ffffff"
  ink: "#111512"
  ink-2: "#3d433f"
  ink-3: "#636a65"
  band: "#111512"
  band-deep: "#0a0d0b"
  band-2: "#2b322d"
  band-ink: "#f7f6f2"
  mark: "#ffd84a"
  mark-soft: "#fff3c2"
  mark-deep: "#8a6a00"
  safe: "#0a7a46"
  safe-soft: "#ddf3e6"
  risk: "#c4361d"
  risk-soft: "#fbe5df"
  amber: "#8f5600"
  amber-bright: "#f2a900"
  amber-soft: "#fcedc9"
  blue: "#2350d8"
  blue-soft: "#e5ebfc"
  sim: "#4d5450"
  line: "#e2e0d8"
  line-strong: "#cbc8bd"
  whatsapp: "#128c4a"
  whatsapp-deep: "#0d6b47"
  telegram: "#1f8ac4"
  telegram-deep: "#17709f"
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

**Creative North Star: "Highlighter on a bill"** (replaced "The Counter Standee" on 2026-12-03)

A real bill on the counter, marked up with a yellow highlighter: the yellow shows what Lekha read and what matters. Near-black ink carries structure (buttons, official card headers, dark landing sections); warm white is the ground. Lekha still speaks money first: one big rupee amount, one plain state, said in the owner's language. The landing page sells (Persuade). The owner app, JanAI Café, the driver link, `/judges`, and `/evals` are working tools (Operate). Both use the same tokens and differ only in how loud they are.

The system is light-only and flat. The use scene is a shop counter in daylight, on a cheap Android phone, and a judge's laptop. Structure comes from white cards on counter-grey, and the deep ink band marks what is official. Each colour has exactly one job. Rubber stamps, ledger paper, tilted state graphics and "thump" animations were the old look, and the redesign rejects them.

**Key Characteristics:**
- The rupee amount is the headline of every card (`.amount`, tabular, Indian lakh grouping).
- The standee band (deep ink header) heads every official card: Credit Guard, e-way bill, return, the month summary, earnings, the QR standee.
- State is a small chip with a dot or a tick and a plain word. Colour is never the only signal.
- IDs, GSTINs, bill numbers and refs are set in Geist Mono, like a transaction ID on a payment receipt.
- WhatsApp green appears only inside the hero phone and on "Say hi on WhatsApp" buttons. Lekha's own chat (the Try-it panel, Ask Lekha) uses band and white.

## Colors

Restrained on Operate surfaces and committed on the landing page, where full-bleed band sections (A month at Vijaya's shop, the privacy card, final call, footer) and the marker-yellow Try-it band own whole screens.

### Primary
- **Ink Band** (`#111512`): primary buttons, active nav, the user's own chat messages, dark landing sections (`Month`, `PrivacyCard`, `FinalCta`, `Footer`). Hover uses `#2b322d`.
- **Marker** (`#ffd84a`, soft `#fff3c2`, deep `#8a6a00`): the highlighter. Fields Lekha read, the hero headline stroke, the Try-it band, the result amount, the selected return line. Background only, always with ink text; never text colour on white.

### Neutral
- **Counter Grey** (`#f7f6f2`): the page ground everywhere. `#eceae3` (`--ground-2`) is the second neutral for quiet fills and skeletons.
- **Standee White** (`#ffffff`): cards and panels.
- **Ink** (`#111512` / `#3d433f` / `#636a65`): text from primary down to tertiary. Tertiary passes AA on both grounds.
- **Line** (`#e2e0d8` / `#cbc8bd`): dividers, and borders on ghost controls.

### State (one job each)
- **Safe** `#0a7a46` on `#ddf3e6`: safe, filed, approve and file, money earned.
- **Risk** `#c4361d` on `#fbe5df`: at risk, not filed, rupees lost. On band backgrounds, risk amounts lighten to `#ff8a73`.
- **Amber** `#8f5600` text, `#f2a900` dots, on `#fcedc9`: needs you, reading, waiting, demo data.
- **Blue** `#2350d8` on `#e5ebfc`: links, focus ring, draft, sale bills, the selected row.
- **Sim** `#4d5450`: only the dashed "SIMULATED MOCK GST PORTAL" badge.
- **Channels**: WhatsApp (`#128c4a` / `#0d6b47`) and Telegram (`#1f8ac4` / `#17709f`).

**The One Job Rule.** Green never decorates, red never warns about anything but money or a deadline, and amber always means a person is needed.

## Typography

**Faces:** Geist sets Latin text and all numerals. Noto Sans Devanagari and Noto Sans Kannada set Hindi and Kannada, the same scripts the PDF exports use. Geist Mono sets IDs. One stack serves every script, so a language switch never changes the layout.

- **Display** (600, -0.035em, 1.02): landing headings only. Under hi/kn the line height opens to 1.3 and tracking returns to 0.
- **Headline** (500, -0.02em): page titles in the app (1.75–2rem fixed) and section subheads.
- **Amount** (600, -0.03em, tabular): every rupee figure. Indian grouping (₹1,13,280) in every language.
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

- **Hero demo** (`src/components/marketing/HeroDemo.tsx`): a dark stage with a sample tax invoice and a WhatsApp phone on one clock. Steps Send · Read · Check · Safe on a clickable rail with pause; fields light up in marker as the beam passes; checks tick; the credit counts up. Pauses off screen; under reduced motion each step shows its finished state.
- **App frame** (`src/components/app/Shell.tsx`): sidebar with the business card, a "Send a bill" button, large labelled nav, an Ask Lekha card and a labelled Log out. Phones: a bottom bar of four places with Ask Lekha raised in the middle (no floating button); Trucks is reached from Home.
- **Owner home** (`src/app/app/page.tsx`): one status sentence ("3 things need your OK"), money `Stat` cards, a 4-item module radar (`Compliance`, `Inbox`, `Bills`, `Trucks`), the return as a marker-yellow card with its due date and Compliance Pack ZIP download, then bills to check with explicit Open buttons.
- **2026 IMS Inbox & GSTR-2B fetch** (`src/app/app/credit/ImsInboxCard.tsx`, `Upload2b.tsx`): interactive Accept / Reject / Pending pills on confirmed purchase bills plus GSTR-2B JSON upload and demo/portal fetch.
- **gst.gov.in filing guide** (`src/components/app/PortalGuide.tsx`): step-by-step GSTR-1 and GSTR-3B portal instructions on the Return page with copyable box amounts.
- **Page titles** (`PageTitle`): every page has one plain line under its title saying what the page is for. Owners may have basic computer skills only.
- **Ask Lekha** (`AskDrawer.tsx` + `Chat` variant "panel"): one header, an opening message from Lekha with tap-to-ask questions, ink user bubbles, soft grey Lekha bubbles, one pill-shaped message box with attach, mic and send.
- **Sidebar** folds to icons (`SidebarFrame.tsx`, remembered in localStorage); every label inside hides through the `sb` group's `data-collapsed`.
- **Guided tours** (`src/components/Tour.tsx`, driver.js): one per surface (`owner` on `/app`, `janai` on `/janai`, `janai-visit` on `/janai/*`), anchored on `data-tour` attributes, skipping anything not on screen. They start once on demo data and replay from the "Tour" button. Styles live in `src/components/tour.css`.
- **Demo PINs** are never a secret on demo data: `DemoPin` shows "Demo PIN 2468 · Tap to fill" next to every PIN prompt.
- **JanAI Café**: owner card and a vertical three-step stepper (Consent, Visit, Help) on the left, the current step on the right; consent has language tabs, opening in the page language on demo data and marking the owner's language.
- **Story mode** (`/story`, `src/components/story/`): 10 chapters lit two ways — the band for "before" and "next", warm daylight for the month and interviews. The narrated text sits left and the sentence being spoken gets the marker stroke (`.say`); the scene on the right changes on the same line, drawn on a fixed 520 × 560 sheet and scaled to fit. Progress is a timeline of chapters filled in marker. Under reduced motion scenes switch states without moving. The landing teaser is `Month.tsx`: six dated/interview highlights as a ledger on the band, each row opening its chapter.
- **Demo entry** (`src/components/RoleCards.tsx`): *Vijaya Precision Works* (`owner`), *Annapoorna Canteen & Mess* (`canteen`), and *JanAI Café* (`janai`) demo cards, on the login page, `/try`, and the landing page. `/demo` links are plain `<a>` so they are never prefetched (prefetching would start a demo session).
- **Feature tiles** (`Tile` / `Tray` in `src/components/marketing/Tile.tsx`): title, one line, then the real screen in a tray, laid out as a 6-column bento.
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
- **Do** keep motion to state changes. The authored moments are the hero demo and the headline marker drawing in once.
- **Don't** bring back rubber stamps, tilted labels, ledger rules, red cloth or thump animations.
- **Don't** imitate WhatsApp outside the hero phone.
- **Don't** use violet, gradient text, glass, eyebrow labels above headings, or emoji as icons.
- **Don't** hide content behind entrance animations: everything is visible without JS and under reduced motion.
