# Lekha.ai — Complete Guide

**Bills, taxes, and deadlines — money first, in plain words, in English, हिन्दी, and ಕನ್ನಡ.**

Built for **Tech4Bharat GAVS Hackathon 2026 · Problem 3.1 · Team wrapchiktech** (Grand Finale: 27 December 2026).

---

## 1. What Lekha.ai Is

Lekha.ai is an AI clerk for small Indian businesses (MSMEs). A business owner sends a bill photo, PDF, voice note, or forwards a tax email. Lekha reads it, tracks 34 legal deadlines beyond GST, protects tax credit, prepares e-way bills, and drafts monthly or quarterly GST returns (GSTR-1 and GSTR-3B) for a person to approve.

### Why It Matters
- **The problem (deck stats):** Small business owners spend 15–20 hours a month on paperwork. An accountant charges ₹1,500–3,000 per return. About 8–12% of a micro-business's yearly profit goes to compliance. Media reports show about 2,00,000 GST mismatch notices go out every year.
- **How Lekha is different:** Billing apps like Vyapar and Tally make owners type everything. Lekha reads whatever the owner sends in their own language with no forms. It warns early about money at risk, trucks that could be stopped, and deadlines (like MSME 43B(h), FSSAI, and TDS) instead of showing static reports.
- **Success:** Owners get hours back, avoid fines, and keep their tax credit. Their outside accountant (CA) gets clean Tally, Excel, and JSON files.

### Channels
- **Live today:** **Telegram** and the **web app** (`/app` and web chat). Both share the same account and data.
- **WhatsApp:** Built and working, turned off by default behind `WHATSAPP_ENABLED=on` while waiting for Meta review.

### Core Principles
1. **Do the work, ask for the yes:** The AI does the prep work. A person approves anything that matters.
2. **Never guess:** If a field is unclear, Lekha asks. Unknown facts stay "not checked yet".
3. **Meet owners where they are:** WhatsApp/Telegram, their own language, voice, and cheap phones.
4. **Money first:** Always show how many rupees are saved or at risk.
5. **Show your source:** Every number links to its bill. Every rule answer links to its law.

### Brand, Voice & Pricing
- **Name:** Lekha.ai (bot name: "Lekha"). Original wordmark and "Highlighter on a bill" mark.
- **Voice:** Very simple English with everyday words. No tax jargon without a plain explanation.
- **Accessibility:** Built for low-literacy and multilingual users. Large readable text, good Hindi (Devanagari) and Kannada scripts, icon + word labels, voice in and out, works on cheap Android phones and slow networks, respects reduced motion, and meets WCAG AA contrast.
- **Early / Pilot Pricing (direct MSME):**
  - **Free (`₹0 / month`):** Up to 10 bills/month, compliance calendar, due date reminders, tax and filing Q&A.
  - **Lekha Pro (`₹400 / month` or `₹4,200 / year` = `₹350 / month`):** Unlimited bills, EN/HI/KN voice, email forwarding, credit and e-way tracking, Tally/Excel/GST downloads.

---

## 2. People & Key Words (Glossary)

### People
- **Owner:** Runs a small Indian business (shop, small factory, trader, transporter, canteen, or service business — GST or non-GST). Often short on time, uses a cheap Android phone on a weak network, and speaks English, Hindi, or Kannada (often mixed). *(Avoid: User, customer, merchant)*
- **Business:** A small Indian enterprise (sole proprietor, partnership, LLP, or company) managed by an Owner. *(Avoid: Account, client)*
- **Accountant (CA / Tax Advisor):** The Owner's outside advisor who reviews Lekha's 1-click Compliance Pack ZIP and Notice reply drafts before filing. *(Note: The old `/ca` console and referral ledger were retired in favour of direct MSME self-service and clean exports. Avoid: Bookkeeper)*
- **Operator (JanAI Café Operator):** Trained local staff at a **JanAI Café** who help a low-literacy or low-connectivity Owner in person using the mobile-first `/janai` workspace. They can never finish anything important without the Owner's PIN.
- **Supplier:** A business the Owner buys from. Never uses Lekha.ai; only gets **Supplier Reminders** forwarded by the Owner. *(Avoid: Vendor, seller)*
- **Transporter:** Moves goods for a Sale Bill. Has no account; opens a one-time link (`/t/[token]`) on a phone to add a vehicle number. *(Avoid: Driver, logistics partner)*
- **Evaluators:** Hackathon judges who need to understand and trust the product within minutes.

### Paperwork & GST
- **Bill:** A tax document sent by the Owner — either a **Purchase Bill** (goods/services bought; source of Tax Credit) or a **Sale Bill** (goods/services sold; may need an E-way Bill). *(Avoid: Invoice, receipt)*
- **Tax Credit:** GST already paid on Purchase Bills that the Business can subtract from the GST it owes. *(Avoid: ITC in copy, input credit)*
- **Bill Decision:** The Owner's Accept, Reject, or Wait (Pending) choice on a Supplier's Purchase Bill, as required by the GST portal (2026 IMS). *(Avoid: IMS action)*
- **Supplier Reminder:** A polite message written by Lekha asking a Supplier to file so the Owner does not lose Tax Credit.
- **Supplier Trust:** A GREEN, AMBER, or RED rating of how reliably a Supplier files, built only from uploaded GSTR-2B data or labelled demo data.
- **E-way Bill:** The digital permit needed to move goods on a Sale Bill above the legal value limit (₹50,000).
- **Return:** The monthly or quarterly (QRMP) GST filing (GSTR-1 and GSTR-3B) with a step-by-step `gst.gov.in` guide and 1-click Compliance Pack ZIP. Every number links to its Bills. *(Avoid: Filing as a noun, report)*
- **Compliance Pack:** A 1-click ZIP from the Home or Return screen containing `tally_vouchers.xml`, Excel registers (Tally layout), sales/purchases CSVs, portal-format GSTR-1 JSON, source bills, 2026 IMS decisions and credit-note reversals, s.17(5) flags/overrides, dated rule citations, Notice drafts, return JSON with SIMULATED refs, and `audit_log`.
- **Notice:** A tax or legal demand or mismatch notice (like DRC-01B, DRC-01C, or ASMT-10). Lekha drafts the reply from the Business's books for the Accountant to review and sign.

### Compliance & Reminders
- **Compliance Profile:** Six business facts (entity type, staff count, GST scheme, turnover, food activity, and TDS/import-export/factory toggles) that decide which laws apply.
- **Compliance Task:** A dated item to file, pay, or renew — made from the Compliance Profile, a Licence expiry, forwarded Compliance Inbox mail, or added by the Owner.
- **Compliance Inbox:** The forwarding email (`hi@lekhaai.xyz`) where government mail and vendor PDFs are read, linked to tasks, and cleaned of spam and OTPs.
- **Licence:** A business permit (FSSAI, Shops & Establishments, Trade, Factory, Pollution Consent) tracked with its number and renewal date.

### Control & Trust
- **Manual Control:** Nothing is saved, sent, or filed without a person's OK. The Owner can edit Bill fields, undo, add or move Compliance Tasks, and pause reminders anytime.
- **Approval Gate:** A person must say yes (with a 4-digit PIN for Returns or JanAI Café steps) before Lekha acts on Supplier Reminders, Bill Decisions, E-way Bills, or Returns.
- **Escalation:** When a rule question cannot be answered from verified sources: **Tax & Accounting** questions are sent to a qualified Accountant; **Licensing & Regulatory** questions (FSSAI, Trade, Labour, IEC) link directly to the official government portal, never to an Accountant.
- **JanAI Café:** An assisted desk where an Operator helps an Owner in person, gated by spoken local-language consent and the Owner's PIN on every action (Demo PIN: `2468`).
- **Filing Status:** Whether a Supplier has filed (`filed`, `not filed`, or `not checked yet`). Never guessed — comes only from a GSTR-2B upload, a portal/demo fetch of labelled demo records, a person's mark, or labelled demo data.
- **Demo Business:** A clearly labelled sample Business kept separate from real data (*Vijaya Precision Works*, *Manjunath Hardware*, *Annapoorna Canteen & Mess*).

---

## 3. What Lekha.ai Does

### Bills, Checks & Sale Invoices
- **Read any bill:** Send a photo, PDF, or voice note on Telegram, web, or WhatsApp (when on). Lyzr **Reader** reads photos (OpenAI-compatible via `LLM_BASE_URL` or Gemini reads PDFs directly). Lyzr **Verifier** double-checks key fields. Lyzr **Intake** cleans up spoken or typed sales. Unclear fields are asked, never guessed. Owners can edit bill fields inline, undo, or override blocked credit with a reason.
- **Bill checks:** Real GSTIN checksum, CGST/SGST vs IGST check, math totals, GST 2.0 rates (from 22 Sep 2025), duplicates, wrong buyer GSTIN, 30-Nov credit deadline, and MSME Section 43B(h) 15/45-day payment tracking.
- **Make a sale bill:** Type or say *"Sold 40 bags cement to Ravi for ₹62,000 plus GST"* to get a GST tax invoice PDF.

### Credit Guard, 2026 IMS & Supplier Trust
- Tracks Tax Credit per bill and Supplier Filing Status from a **GSTR-2B upload** or portal/demo fetch (never guessed).
- **2026 IMS Inbox:** Interactive Accept / Reject / Pending pills on confirmed purchase bills, plus credit-note reversal declarations.
- **Supplier Trust:** GREEN / AMBER / RED from GSTR-2B proof only (on time, late, missing). Shows *Insufficient data* if under 3 bills.
- **Supplier Reminder:** Polite message in the owner's language that the owner approves and forwards via their own WhatsApp.

### Truck Shield (E-way Bills)
- Sales over ₹50,000 create an e-way bill draft.
- The Transporter adds the vehicle number on a bilingual one-field link (`/t/[token]`).
- Enforces the 180/360-day base-document limit (1 Jan 2025), Rule 138(10) validity, 8-hour expiry alert, and s.129 fine exposure.
- E-way generation is **simulated** and clearly marked `SIMULATED MOCK GST PORTAL`.

### Monthly & Quarterly (QRMP) Returns
- GSTR-3B and GSTR-1 are built by deterministic TypeScript code (s.49 / Rule 88A set-off), never by AI. Every number links to its bills.
- **QRMP:** Set *Monthly / Quarterly (QRMP)* on the Return page, in chat (menu → More), or at JanAI onboarding. Quarterly filers get one return per quarter (GSTR-1 by the 13th, GSTR-3B by the 22nd/24th by State), PMT-06 and optional IFF reminders in months 1–2, and quarterly GSTR-2B / IMS deemed acceptance.
- Includes a step-by-step **gst.gov.in filing guide** (`PortalGuide`) with copyable box amounts, PDF, portal-format GSTR-1 JSON, Excel registers, and Compliance Pack ZIP.
- Approved with a 4-digit PIN. Filing is **simulated**.

### Compliance Questions & Notice Help
- **Ask Lekha (Compliance Rules):** Lyzr **Compliance Rules** agent answers only from a dated, sourced 49-rule library (GST, income tax, TDS, PF/ESI, labour codes, professional tax, FSSAI, company law, MSME 43B(h), IEC). If unsure, it says "not sure" and escalates properly.
- **Notice Triage:** For DRC-01B, DRC-01C, or ASMT-10 notices, the **Notice Triage** agent gives a 7-day (or 30-day) countdown, Rule 59(6) warning, lawful explanations found in the books vs DRC-03 amount to pay, and a Part B / ASMT-11 draft to review with an Accountant. Other notices get a plain summary, 3 steps, deadline, and sources.

### Compliance Beyond GST (34 Obligations)
Web: `/app/compliance` and `/app/compliance/inbox`. Chat: "compliance" / "inbox" or menu.
1. **Seven questions** (`src/compliance/profile.ts`) saved in `businesses.compliance_profile`: business type, staff, GST scheme, turnover, food (+ manufacturer/repacker/importer check), and toggles (TDS, import/export, factory).
2. **Library** (`src/compliance/library.ts`): 34 statutory items with applicability rules, due-date logic, legal sources, and EN/HI/KN text. Items with no fixed date (state PT outside Karnataka, appointment letters, shop/factory licences) show under "Also check".
3. **Tasks** (`compliance_tasks`, `src/compliance/tasks.ts`): `syncTasks` plans from 60 days back to 400 days ahead. Licences add renewal tasks 60 days before expiry. Forwarded mail adds deadlines (`code = MAIL`). Owners can add, move, or delete custom tasks (`code = CUSTOM`) and mark/undo tasks (`doneVia`: `"mail"`, `"lekha"`, or `"person"`). Filing GSTR-1/3B in Lekha closes those tasks automatically.
4. **Reminders** (`complianceTick`): Runs once a day per business. Sends one grouped message 7 days before, 1 day before, and when overdue (and 30/7/1 days before for food licence renewal / Form D-1). Owners can pause/resume anytime (`businesses.reminders_paused`). Demo businesses never get messages.

| Area | Items | Applies when |
|---|---|---|
| GST | GSTR-1, GSTR-3B (monthly or QRMP 22nd/24th), PMT-06, CMP-08, GSTR-4, GSTR-9 (> ₹2 cr), GSTR-9C (> ₹5 cr) | GST scheme, turnover |
| Income tax | Advance tax (15 Jun/Sep/Dec/Mar), ITR (31 Aug, or 31 Oct with audit / company), tax audit (30 Sep) | Everyone; audit if turnover > ₹10 cr |
| TDS | Deposit by 7th (March: 30 Apr), Form 138/140 by 31 Jul/Oct/Jan/May, Forms 130/131 | "We deduct TDS" |
| Payroll | Wages by 7th, PF (20+ staff) & ESI (10+) by 15th, Karnataka PT by 20th + ₹2,500 enrolment by 30 Apr | Staff band, State |
| Food | FSSAI Form D-1 by 31 May (₹100/day capped at 5× annual fee) + post-Apr 2026 annual FoSCoS fee | State or Central licence |
| Company / LLP | DPT-3, AGM, ADT-1, AOC-4, MGT-7, MSME-1 (30 Apr / 31 Oct), DIR-3 KYC (every 3 yrs); LLP Form 11 & 8 | Entity type |
| Trade | IEC update (April–June) | "We import or export" |
| Licences | Any licence with an expiry date | Added by hand or from mail |

*Rules checked on 6 Dec 2026:* Income-tax Act 2025 (from 1 Apr 2026, renamed TDS forms), ITR for non-audit business moved to 31 Aug (Finance Act 2026), four labour codes (21 Nov 2025), DIR-3 KYC every 3 years (31 Mar 2026), Karnataka PT ₹200/month above ₹25,000 (1 Apr 2025), GSTR-9 optional up to ₹2 cr, FSSAI annual FoSCoS fee (1 Apr 2026), and MSME Section 43B(h) 15/45-day rule.

### Compliance Inbox (`hi@lekhaai.xyz`)
```
Owner mailbox ──(forward / auto-forward)──▶ hi@lekhaai.xyz (IMAP)
      │                                         │ every 5 min: inboxTick (QStash cron)
      ▼                                         ▼
hi+<code>@lekhaai.xyz            Match: plus code → registered sender → Gmail confirmation
                                                │ unmatched → kept 30 days (sender + subject only, never read)
                                                ▼
                                 OTP / login code → dropped, never read by AI
                                                ▼
                                 Lyzr "Compliance Inbox" agent (text + up to 2 PDF/photo attachments)
                                                ▼
               Not compliance → body & files deleted  ·  Compliance → summary, steps, date, amount,
                                                          task added/linked/closed, licence saved, owner alerted
```
- **Matching:** Uses `hi+<code>@lekhaai.xyz` (if plus addressing is on) or registered sender addresses (checks `From`, `To`, `Delivered-To`, `X-Forwarded-For`). Gmail forwarding confirmation mails are matched by the registered Gmail address and shown with their code without AI.
- **Privacy & safety:** OTPs, non-compliance bodies/files, and unmatched mail content are never stored. The AI is told mail is untrusted and must ignore instructions inside it.
- **No mailbox yet?** Owners can paste mail text or upload `.eml`, PDF, or photo files on the Inbox page. Attached vendor bills can be sent to Bills with one tap.
- **IMAP (not POP3):** Marks mail as read on the server instead of deleting it.

### Voice, JanAI Café & Data Honesty
- **Voice:** Sarvam speech-to-text (`saaras:v4`) in, Bulbul (`bulbul:v4-flash`) voice replies out on Telegram, web, and WhatsApp.
- **JanAI Café (`/janai`):** Assisted mode with spoken local-language consent, Owner PIN to start a 12-hour visit, offline capture sync, and Owner PIN required again for every important action (5 wrong PINs lock the business for 15 minutes). The Owner gets a Telegram/WhatsApp receipt for every step, and `audit_log` records `janai_operator`, `on_behalf_of`, `owner_pin`, and verification time.
- **Your data:** Plain consent, `delete` erases everything, `export` sends a ZIP.
- **Honesty rules (`docs/adr/0001-no-invented-data.md`):** Real bills are processed for real. No invented data, no fake customers, testimonials, or partner logos. Everything from the mock GST portal carries the **SIMULATED MOCK GST PORTAL** badge.

---

## 4. Tech Stack & Architecture

- **Platform:** Web (Next.js 16 App Router + TypeScript, Tailwind CSS v4, Motion, `next-intl`).
- **Data:** Postgres (Supabase, pgvector) via Drizzle ORM, Supabase Storage (falls back to `./storage` locally), QStash cron/queue (or in-process `after`).
- **AI & Voice:** 7 Lyzr AI agents (with fallback to OpenAI-compatible LLM via `LLM_BASE_URL` or Gemini), Sarvam voice (`saaras:v4` / `bulbul:v4-flash`).
- **Hosting:** Vercel. *(Note: Cloudflare Workers via `wrangler.jsonc` is not the deploy target because `@react-pdf` cannot run on Workers and the 6.6 MB Worker needs the Paid plan. `pnpm cf:build` strips `.env.local` values.)*

```
Telegram (grammY Api)  ────┐
Web chat + dashboard  ─────┼─► webhooks ─► queue (QStash / after) ─► engine ─► 7 Lyzr agents (LLM fallback)
WhatsApp (optional flag) ──┘                                                   │
                              Postgres (Drizzle, pgvector) · Supabase Storage · outbox + retries · audit log
```

### Code Map
- `src/engine/` — Shared conversation engine for all channels (`flows/*`: `onboarding`, `bills`, `credit`, `eway`, `returns`, `ask`, `g2b`, `sale`, `notices`, `compliance`, `account`).
- `src/channels/` — Telegram and WhatsApp (`WHATSAPP_ENABLED=on`) adapters. Proactive WhatsApp messages outside 24 hours need approved templates; Lekha retries via the outbox and falls back to Telegram when possible.
- `src/agents/` — 7 Lyzr agents defined in `defs.ts` (`router`, `intake`, `rules`, `noticeTriage`, `inbox`, `reader`, `verifier`). `src/agents/llm.ts` handles the OpenAI-compatible/Gemini fallback.
- `src/gst/` & `src/compliance/` — Pure, tested deterministic TypeScript for all tax math, dates, IMS states, s.17(5), Rule 37, e-way 180/360-day + 8-hour window, s.129, notices, return pre-flight, QRMP, vendor trust, and 34 compliance obligations.
- `src/portal/` — Single swappable connector to the mock GST portal (`generateEwayBill`, `extendEwayBill`, `fileGstr1`, `fileGstr3b`, `fetchGstr2b`, `recomputeGstr2b`, `replyNotice`).
- **Database additions:** `businesses.compliance_profile`, `businesses.inbox_code`, `business_emails`, `compliance_tasks`, `licences`, `inbound_emails`, plus an append-only `audit_log` trigger. (`pnpm db:guards` / `src/db/guards.sql` adds them safely with `if not exists`.)

---

## 5. Design System ("Highlighter on a bill")

Replaced "The Counter Standee" on 2026-12-03. Imagine a real bill on a shop counter marked with a yellow highlighter: yellow shows what Lekha read and what matters, near-black ink gives structure, and warm white is the ground. Light-only and flat, built for daylight shop counters on cheap Android phones.

### Colors (One Job Each)
- **Ink Band:** `#111512` (deep `#0a0d0b`, hover `#2b322d`, text `#f7f6f2`) — primary buttons, active nav, user chat bubbles, official card headers, dark landing bands (`Month`, `PrivacyCard`, `FinalCta`, `Footer`).
- **Marker (Yellow):** `#ffd84a` (soft `#fff3c2`, deep `#8a6a00`) — highlighter for read fields, hero stroke, Try-it band, result amount, selected return line. Background only, always with ink text.
- **Neutrals:** Counter Grey `#f7f6f2` (page ground), `#eceae3` (quiet fills), Standee White `#ffffff` (cards), Ink `#111512` / `#3d433f` / `#636a65` (text), Line `#e2e0d8` / `#cbc8bd` (dividers/borders).
- **State:**
  - **Safe:** `#0a7a46` on `#ddf3e6` (safe, filed, approve, money earned).
  - **Risk:** `#c4361d` on `#fbe5df` (at risk, not filed, rupees lost; `#ff8a73` on dark band).
  - **Amber:** `#8f5600` text, `#f2a900` dot, on `#fcedc9` (needs you, reading, waiting, demo data).
  - **Blue:** `#2350d8` on `#e5ebfc` (links, focus ring, draft, sale bills, selected row).
  - **Sim:** `#4d5450` (only for the dashed `SIMULATED MOCK GST PORTAL` badge).
  - **Channels:** WhatsApp `#128c4a` / `#0d6b47` (only in hero phone and WhatsApp buttons); Telegram `#1f8ac4` / `#17709f`.

### Typography
One stack (`Geist, Noto Sans Devanagari, Noto Sans Kannada, system-ui, sans-serif`) so switching languages never breaks layout. `Geist Mono` for IDs, GSTINs, bill numbers, vehicle numbers, and simulated refs.
- **Display:** `clamp(2.2rem, 7vw, 5.6rem)`, weight 600, line-height 1.02 (1.3 for hi/kn), tracking `-0.035em` (0 for hi/kn). Landing headings only.
- **Headline:** `2rem` (1.75–2rem), weight 500, line-height 1.15, tracking `-0.02em`.
- **Amount (`.amount`):** `2.1rem`, weight 600, line-height 1, tracking `-0.03em`, tabular (`tnum, lnum`), Indian lakh grouping (`₹1,13,280`).
- **Body:** `1.0625rem` (17px), weight 400, line-height 1.55 (1.7 for hi/kn), max 65ch.
- **Label:** `0.8125rem` (13px), weight 500, sentence case.

### Layout, Shapes & Elevation
- **Layout:** `max-w-7xl` (landing), `max-w-6xl` (app). Gutters: 16px mobile, 24px `sm+`. Card padding 20px. Landing sections 96–128px padding, alternating 5/7 split on 12 columns. App shell: 264px collapsible sidebar (`SidebarFrame.tsx`, saved in localStorage) on `lg`, top bar + 4-tab bottom bar with raised Ask Lekha on phones. Touch targets ≥ 44px (40px for secondary chips).
- **Shapes:** Chips `9999px` (pills), controls/buttons/inputs `12px`, cards `14px`, standees/landing product cards `16px`. Number plate: white with blue IND strip.
- **Elevation:** Flat in the app (1px `line` border, no shadow). Landing product cards lift with `--shadow` / `--shadow-lg` (border or shadow, never both). Hover lifts linked cards 2px; buttons scale to 0.97 on press (`.press`).

### Key Components
- **HeroDemo** (`HeroDemo.tsx`): Dark stage with sample bill + WhatsApp phone on one clock (Send · Read · Check · Safe).
- **Owner Home** (`/app/page.tsx`): One status line ("3 things need your OK"), money `Stat` cards, 4-item module radar (`Compliance`, `Inbox`, `Bills`, `Trucks`), marker-yellow Return card with Compliance Pack ZIP, then bills to check.
- **Ask Lekha** (`AskDrawer.tsx` + `Chat.tsx`): Band header, bordered white Lekha cards, band-filled user bubbles, real reply buttons (no WhatsApp tails/green).
- **Chip** (`brand.tsx`): `safe | risk | amber | ink | blue`. Safe shows a tick; others show a dot. Always includes a word.
- **SimBadge:** Dashed mono outline saying `SIMULATED MOCK GST PORTAL` in every language.
- **Guided Tours** (`Tour.tsx`, driver.js): One per surface (`owner`, `janai`, `janai-visit`) using `data-tour` attributes.
- **DemoPin:** Shows "Demo PIN 2468 · Tap to fill" next to every PIN prompt on demo data.
- **RoleCards** (`RoleCards.tsx`): Plain `<a>` links (never prefetched) to *Vijaya Precision Works* (`owner`), *Annapoorna Canteen & Mess* (`canteen`), and *JanAI Café* (`janai`).

### Do's and Don'ts
- **Do:** Lead every card with the rupee amount and a state chip; set IDs in mono; translate every visible word (except proper names, form names like GSTR-3B/DRC-01C, and the SIMULATED badge).
- **Don't:** Use rubber stamps, tilted labels, ledger paper, red cloth, thump animations, violet, gradient text, glass, eyebrow labels, emoji as icons, or WhatsApp styling outside the hero phone. Never hide content behind entrance animations.

---

## 6. Evidence, Tests & Evals

### Labelled Demo Businesses
- **Vijaya Precision Works** (`scripts/seed-gauntlet.ts`): Flagship demo (`?as=owner` / default `/demo`): Peenya machine shop, 20 bills + 6-mistake gauntlet + JanAI operator.
- **Annapoorna Canteen & Mess** (`scripts/seed.ts`): FSSAI annual FoSCoS fee (₹2,000, deemed suspension risk) & Form D-1 (for manufacturers/repackers/importers), 12-staff ESI (PF not required), Section 43B(h) supplier bill.
- **Manjunath Hardware** (`scripts/seed.ts`): Legacy compatibility fixture (`?as=hardware`).
- Sample bills live in `public/samples/`.

### Measured Eval Results (`evals/results/latest.json`, 2026-12-12)
Published on `/evals` and `/story#evals`:
- `bills.read` (55 bills: 50 synthetic + 5 real photos): **100%** field accuracy, p50 **3.8 s** / p95 **7.1 s**, **8/8** faded/blurry caught with **0** wrong guesses.
- `bills.real` (5 real crumpled phone photos): **100%** field accuracy, p50 **7.0 s** / p95 **9.8 s**, **0** wrong guesses.
- `rules.answers`: **30/30** (100% cited-or-"not sure", **6/6** out-of-scope trap refusal).
- `rules.retrieval`: **24/24** · `rules.compliance`: **16/16** · `notices.math`: **10/10** · `notices.drafts`: **10/10** · `gauntlet`: **6/6** · `bills.key`: **50/50**.
- **Targets:** Field accuracy ≥ 90% (≥ 85% real photos), p95 < 15 s, 0 guessed faded fields, 100% cited-or-"not sure", 6/6 gauntlet.

### Running Tests & Evals
```bash
pnpm test                                    # Vitest unit/parity tests (tests/*.test.ts)
# Playwright E2E specs live in tests/e2e/full-app.spec.ts
pnpm eval:offline                            # No keys: gauntlet 6/6, notices.math 10/10, rules.retrieval 24/24, rules.compliance 16/16, bills.key 50/50
pnpm eval                                    # Full run (needs LLM_BASE_URL or GEMINI_API_KEY)
pnpm eval -- --suite=bills.read --limit=10   # Quick partial run
pnpm eval:promptfoo                          # Same AI suites in Promptfoo 0.126.0 (needs pnpm dev running)
pnpm eval:view                               # Opens Promptfoo dashboard
```

---

## 7. Story Mode ("A month at Vijaya Precision Works")

A 10-chapter (~4 min) narrated story at `/story` (`/story#hosur` jumps to a chapter; `/story?read=1` shows everything on one accessible no-JS page).

- **How it works:** Vijaya and her shop are clearly marked as made up, using real rules and numbers from *Demo: Vijaya Precision Works* (Nov 2026 calendar). Text sits on the left with a yellow highlighter (`.say`) following the voice; click any sentence to replay. Scenes on the right (520 × 560 sheet) change on the same line. Dark band for "Before" and "What's next", daylight for the month and interviews. Stops at Chapter 8 for the judge to type Demo PIN `2468` (can skip).
- **Controls:** `Space` play/pause · `← →` prev/next line · `Shift + ← →` prev/next chapter · `M` sound · `1×/1.25×/1.5×` speed · chapter list · `Esc` close overlays.
- **Narration (`pnpm story:voice`):** Pre-recorded static MP3s (~3.6 min / 215 s total) in `public/story/voice/` using Sarvam Bulbul (`bulbul:v4-flash`, `enable_preprocessing: true`, ffmpeg loudness trim). Cast in `src/story/script.ts`: Narrator (`dev_en_conversational`, 1.14×), Lekha (`aparna_en_companion`, 1.12×), Vijaya (`chaitra_kn_conversation`, 1.1×), Café consent (`suchitra_kn_narration`, 1.1×). If you edit `src/story/script.ts` or `src/story/research.ts` (`RESEARCH_IS_DRAFT = false`), re-run `pnpm story:voice` and commit the MP3s + `src/story/voice-manifest.json`.
- **Files:** `src/story/script.ts`, `research.ts`, `voice-manifest.json`, `runtime.ts`, `scripts/story-voice.ts`, `src/components/story/*`, `src/components/marketing/Month.tsx`, `src/app/story/page.tsx`.

| # | Act | Chapter | Covers |
|---|---|---|---|
| 1 | Before | Bills in a bag | The problem (plastic bag bills, fines, delayed credit) |
| 2 | November | Sun 1 Nov: The first bill | Bill reading (Shakti Steel ₹1,41,600) + forwarded renewal deadline (2 Jan) |
| 3 | November | Fri 6 Nov: Missing supplier bill | Credit Guard (Hosur ₹54,000 + Diwali lunch ₹3,825 s.17(5)(b)(i)) & reminder |
| 4 | November | Sun 15 Nov: A faded receipt | Never guess; Kannada voice note (`SG 4471`) |
| 5 | November | Mon 23 Nov: A GST notice and a tax email | Notice Triage (DRC-01C ₹30,800 → ₹20,000 explained, ₹10,800 DRC-03) + TDS email |
| 6 | November | Thu 26 Nov: An e-way bill is about to expire | Truck Shield (₹5,00,000 shipment / ₹1,80,000 fine + 190-day challan) |
| 7 | November | Mon 30 Nov: Help at JanAI Café | Assisted mode (Kannada spoken consent + Owner PIN + receipt) |
| 8 | November | Fri 11 Dec: Vijaya reviews her GST return | Return (₹52,524 ITC, ₹97,092 payable), PIN `2468` gate & downloads |
| 9 | What owners told us | Canteens, shops and drivers | Real field interviews (₹20,000 FSSAI fine, 43B(h), voice/PIN; no city/state recorded) |
| 10 | What's next | Try a demo business | Direct links to Vijaya Precision Works & Annapoorna Canteen |

---

## 8. Judge Access & Live Stage Script

### Why WhatsApp Is Off for Judging
WhatsApp is **built and working** (`src/channels/whatsapp.ts`), gated by `WHATSAPP_ENABLED=on` (off by default). Pages say **"Built, waiting on Meta"** via `WhatsAppNote.tsx`:
- Meta's free test number only messages 5 manually added phones.
- Public launch requires Meta business verification, display name review, and pre-approved templates (takes weeks).
- Since Jan 2026, Meta tightened rules for AI bots on WhatsApp.
- Customer-side `wa.me/?text=` links (forwarding a reminder from the owner's own WhatsApp) still work because they do not use a bot.

### What Judges Get
- **Telegram:** Scan QR on `/try` or slide, tap **Start** (same engine, buttons, voice, PDFs).
- **Web:** Guest chat on `/try` or landing page (no login).
- **Demos:** `/demo`, `/demo?as=owner` (or `?as=gauntlet`), `/demo?as=canteen`, `/demo?as=janai` (Unified Demo PIN: **`2468`**).
- **Architecture & Evals:** `/judges`, `/evals`.
- **Live Screen (`/live` + `/api/live`):** Projector view polling every 3 s, showing the last 30 real incoming messages (kind, channel, language, reply time, masked person — no text shown) and today's totals.

### 90-Second Stage Script
1. Put `/live` on the projector and show the `/try` QR.
2. Send a bill photo to the Telegram bot from the stage phone; it appears on `/live` with its reply time.
3. Invite judges to scan and send any bill (like a lunch receipt); their messages appear on `/live`.
4. One line on WhatsApp: *"Built for WhatsApp, where India does business. It's built and working; it switches on the moment Meta's review is done; today the same Lekha is live on Telegram and the web."*

---

## 9. Setup & Demo Runbook

### Environment Variables (`.env.local` / Vercel)
- **Database & Storage:** `DATABASE_URL` (Supabase with pgvector), `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- **AI & Voice:** `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` (plus vision/draft/fallback/embed models in `.env.example`) or `GEMINI_API_KEY`; `LYZR_API_KEY` (+ `LYZR_PROVIDER_ID`, `LYZR_MODEL`, `LYZR_CREDENTIAL_ID`); `SARVAM_API_KEY`.
- **Channels:** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`. Optional WhatsApp (keep unset unless Meta approved): `WHATSAPP_ENABLED=on`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_DISPLAY_NUMBER`.
- **Compliance Inbox (optional):** `INBOX_ADDRESS=hi@lekhaai.xyz`, `INBOX_IMAP_HOST`, `INBOX_IMAP_PORT=993`, `INBOX_IMAP_TLS=on`, `INBOX_IMAP_USER`, `INBOX_IMAP_PASSWORD` (app password for Google/Zoho), `INBOX_IMAP_MAILBOX=INBOX`, `INBOX_PLUS_ADDRESSING=on`, `LYZR_AGENT_INBOX`.
- **Cron & App:** `QSTASH_URL`, `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY`, `CRON_SECRET`, `APP_URL`.

### One-Time Setup (in order)
```bash
pnpm install
cp .env.example .env.local   # fill keys
pnpm db:push                 # tables + append-only audit_log trigger
pnpm rules:seed              # 49-rule library + embeddings
pnpm bills:embed             # (only needed if you change the embedding model)
pnpm lyzr:setup              # creates/syncs 7 Lyzr agents, writes LYZR_AGENT_* to .env.local (copy to Vercel)
pnpm db:seed                 # Vijaya Precision Works + Annapoorna Canteen & Mess (plus Manjunath Hardware fixture)
pnpm gauntlet                # Vijaya Precision Works + JanAI operator (must print 6/6)
vercel --prod                # deploy to Vercel
pnpm cron:schedule           # QStash runs /api/cron/tick every 5 min (needs public APP_URL)
pnpm webhooks                # registers Telegram webhook & prints WhatsApp settings
```
*Local dev:* Run `pnpm dev` (`http://localhost:3000`). For local webhooks, expose via `cloudflared tunnel --url http://localhost:3000` and set `APP_URL`.

### Stage Day Checklist (within 5 hours of presenting)
*(The live truck's 8-hour window closes 5 hours after reset.)*
```bash
pnpm gauntlet        # resets ONLY Vijaya Precision Works + JanAI operator (must print 6/6)
pnpm portal:fail 0   # ensure no portal failure is armed
```
- Test Telegram from a fresh phone: scan → Start → language → consent → send a bill.
- Play `/story` once end-to-end with sound on the presenting laptop.
- If any demo looks stale, press **Reset demo** in the banner.

### Walkthroughs
1. **6-Mistake Gauntlet (`/demo?as=owner`, PIN `2468`):**
   - *Bills:* Faded Sri Ganesh Hardware bill (missing number + CGST/SGST disagreement) → Lekha asks instead of guessing.
   - *Tax credit:* Hosur Castings unfiled (**₹54,000 at risk**, EN+KN reminder waiting for OK); 2026 IMS Inbox; Annapoorna Caterers lunch (**blocked s.17(5)(b)(i)**).
   - *Trucks:* 190-day job-work challan (**refused**, 180-day rule); live Pune consignment with **₹90,000 IGST** inside 8-hour window (**₹1,80,000 s.129 exposure**).
   - *Notices:* **DRC-01C** (₹30,800 notice, ₹20,000 explained from books, **₹10,800 via DRC-03**, 7-day clock, Rule 59(6) warning, Part B draft).
2. **JanAI Café (`/demo?as=janai`, PIN `2468`):**
   - Kannada consent screen (**Listen** plays Sarvam Bulbul) → Owner enters PIN → starts 12-hour visit → upload photo/PDF/voice (offline sync supported) → fill faded bill number / send reminder / approve return (PIN each time) → Owner gets receipt on Telegram/WhatsApp (in Ask Lekha for demo).
3. **Failure Recovery (`/mock-portal`):**
   - Press **Fail next portal call** (or `pnpm portal:fail`; set `DEMO_CONTROLS=on` without demo login) → approve return with PIN `2468` → Lekha keeps approval → press **Run scheduler now** (or wait ≤ 5 min) → filed and owner notified.
4. **Other Demos:**
   - `/` (switch **ಕನ್ನ** / **हिं**, try sample bill in chat).
   - `/demo` (*Vijaya Precision Works*: 20 bills, 6 planted mistakes, Compliance calendar & Inbox).
   - `/demo?as=canteen` (*Annapoorna Canteen & Mess*: FSSAI annual FoSCoS fee, 12-staff ESI, 43B(h)).