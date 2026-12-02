# Design: the modern bahi-khata

Lekha.ai looks like a merchant's account book that does its own work. One world across the landing page, the owner app, the accountant console and the transporter page.

## Color (light only; the use scene is a shop counter in daylight and a judge's laptop)
| Token | Value | Use |
|---|---|---|
| `--paper` | #f6f1e6 | Page ground (ledger paper) |
| `--sheet` | #fffdf7 | Panels, slips |
| `--paper-2` | #efe8d8 | Quiet fills, chips |
| `--rule` / `--rule-strong` | blue 14% / 26% | Ledger rules, row dividers |
| `--margin` | #c8372d | Red double margin line |
| `--ink` / `--ink-2` / `--ink-3` | #1b2045 / #474b69 / #6e7088 | Text |
| `--cloth` / `--cloth-deep` / `--cloth-ink` | #a3201b / #7c1511 / #fbe9e3 | Bahi-khata red cloth: full-bleed bands, primary approve action |
| `--gold` | #e2b04a | Running stitch on cloth |
| `--turmeric` / `--turmeric-soft` | #e9a21a / #f8e2a6 | Highlights, "needs you" tags, cash-to-pay figure on ink |
| `--leaf` | #1e7a47 | Safe / filed / approve |
| `--risk` | #b3261e | At risk / not filed |
| `--royal` | #2c4f9e | Links, focus ring, draft |
| `--violet` | #6b3fa0 | SIMULATED only |
| `--wa*` | greens + wall | Only inside chat surfaces |

Strategy: committed. Red cloth owns whole bands (problem, pricing highlight, final call), ink owns the agents band; everything else is paper.

## Type
Anek Latin / Devanagari / Kannada (one family, all three scripts, `wdth` axis). `.display` 112% width, 700, -0.03em; `.headline` 106%, 650. Body 17px, line-height 1.55 (1.7 for hi/kn). Numbers always `tabular-nums`, Indian grouping (₹1,23,456) in every language.

## Signature elements
- **Rubber stamp** (`<Stamp>`): the only way a state is shown: SAFE, AT RISK, NOT CHECKED, DRAFT, APPROVED, SIMULATED, DEMO. Double inset border, slight tilt, multiply blend. Lands with a short, non-bouncy thump.
- **Ledger rules** and the red double margin on hero, try-it and accountant sections.
- **Stitch** dashed gold border around slips set on red cloth.
- **Perforated edge** on permits (e-way bill slip).
- **Indian number plate** for vehicle numbers.
- **Live phone** in the hero playing a real Lekha conversation.

## Components
Panels: radius 14px, 1px ring `--line`, no shadow (app); marketing slips add `--shadow-lg`. Buttons: pills; primary WhatsApp green on landing, ink in the app, cloth for approve-and-file. Bottom tab bar (5 tabs) on phones, sidebar on desktop; Ask Lekha drawer is the same chat engine as WhatsApp.

## Motion
One authored moment per surface: the phone conversation and stamp thump (hero). Sections settle in once (opacity + 18px). Everything is visible without JS and under reduced motion.
