# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, Motion, next-intl. Postgres (Supabase) via Drizzle. Chosen by the user: TypeScript + Next.js, Lyzr AI for agents, Supabase, Meta WhatsApp Cloud API, Telegram, Sarvam voice, Vercel.

## Users

- **Owner**: runs a small GST-registered or non-GST Indian business (shop, small factory, trader, transporter, canteen, service business). Often low on time, sometimes low literacy, often on a cheap Android phone with a weak network. Lives in WhatsApp/Telegram. Speaks English, Hindi or Kannada (often mixed).
- **External Accountant (CA / Tax Advisor)**: the Owner's own advisor who reviews Lekha's 1-click Compliance Pack ZIP (Tally XML, Excel registers, CSVs, GSTR-1 JSON, source bills, audit log) and Notice reply drafts (Part B / ASMT-11) before submission. (The separate `/ca` console and referral ledger were retired in favour of direct MSME self-service and clean exports.)
- **Transporter**: no account; opens one link (`/t/[token]`) on a phone to add a vehicle number.
- **JanAI Café Operator**: staff at a local JanAI Café who help a low-literacy or low-connectivity Owner who is physically present. Works in the mobile-first `/janai` workspace; cannot finish anything that matters without the Owner entering their PIN.
- **Evaluators**: hackathon judges (Tech4Bharat GAVS Hackathon 2026, Problem 3.1, team wrapchiktech) who must understand and believe the product within minutes.

## Product Purpose

"Bills, taxes and deadlines." Lekha.ai reads a small business's bills and forwarded government/vendor emails, tracks 34 statutory obligations beyond GST, protects tax credit (2026 IMS + GSTR-2B), prepares e-way bills and drafts monthly/quarterly GST returns (GSTR-1 and GSTR-3B) for a person to approve. Success: owners get hours back, avoid fines, keep their tax credit; their external CA gets clean Tally/Excel/JSON working files.

## Positioning

WhatsApp-first (Meta Cloud API sandbox live for test users; live today on Telegram and web chat), in the owner's own language, by photo, PDF, forwarded email, or voice note, with no forms. Billing apps (Vyapar, Zoho Books, Tally) make the owner type everything; Lekha.ai reads whatever the owner sends, warns early (money at risk, trucks that could be held, MSME 43B(h) & FSSAI/TDS deadlines) instead of showing static reports, answers only from a dated, cited 49-rule library, and never files anything without a person's approval.

## Operating Context

Owner chats with the bot (Telegram, web chat, or WhatsApp when enabled) and uses the owner web app (`/app`). Bills arrive as photos, PDFs, forwarded emails (`hi+<code>@lekhaai.xyz`) and voice notes. Month-end or quarter-end (QRMP): draft return built by deterministic TypeScript code, every number linked to its bills, with a step-by-step `gst.gov.in` filing guide (`PortalGuide`), Compliance Pack ZIP export, and 4-digit PIN approval. The GST portal, NIC e-way bill system and filing are simulated and labelled SIMULATED.

## Capabilities and Constraints

- Seven Lyzr agents: Router, Reader, Verifier, Intake, Compliance Rules (49 dated rules), Notice Triage (DRC-01B / DRC-01C / ASMT-10 replies to review with an accountant), and Compliance Inbox (`hi+<code>@lekhaai.xyz` mail & vendor PDF triage after deterministic pre-LLM filtering). A vision model reads documents via Reader/Verifier, and Sarvam handles voice (`saaras:v4` / `bulbul:v4-flash`). All tax arithmetic, dates, IMS states, e-way blocks, returns, compliance calendars (34 obligations), and penalties are deterministic TypeScript code in `src/gst` and `src/compliance`, never the AI.
- Approval Gate & Manual Control: supplier reminders, 2026 IMS accept/reject/pending decisions, inline bill edits/undo, custom compliance tasks, reminder pause/resume, e-way bills and returns keep a person in control.
- No invented data (`docs/adr/0001-no-invented-data.md`): supplier filing status comes only from a real GSTR-2B upload, portal/demo fetch of labelled demo records, a person's mark, or the labelled Demo Business.
- Languages: English, Hindi, Kannada across bots and web.
- JanAI Café assisted mode: lean `/janai` workspace, Owner PIN confirmation gate (unified Demo PIN `2468`), and a Telegram/WhatsApp receipt to the Owner for every assisted action.

## Brand Commitments

- Name: Lekha.ai (bot persona "Lekha"). Original wordmark and "Highlighter on a bill" mark.
- Voice: absolutely simple English with common everyday words; no tax jargon without a plain explanation.
- Deck statistics may be shown as-is: owners spend 15–20 hours a month on paperwork; an accountant charges ₹1,500–3,000 per return; 8–12% of a micro-enterprise's yearly profit goes on compliance; about 2,00,000 mismatch notices a year (media reports).
- Direct MSME pricing (labelled as early/pilot pricing): **Free** `₹0 / month` (up to 10 bills/month, compliance calendar, due date reminders, tax & filing Q&A) and **Lekha Pro** `₹400 / month` or `₹4,200 / year` (`₹350 / month`, unlimited bills, EN/HI/KN voice, email forwarding, credit & e-way tracking, Tally/Excel/GST downloads).

## Evidence on Hand

- Labelled Demo Businesses: *Vijaya Precision Works* (flagship demo & default `/demo`: 20 bills + 6-mistake gauntlet, `scripts/seed-gauntlet.ts`) and *Annapoorna Canteen & Mess* (annual FoSCoS fee & deemed suspension risk, 12-staff ESI, Section 43B(h), `scripts/seed.ts`); sample bills at `public/samples/`. (*Manjunath Hardware* stays only as an internal test/compatibility fixture behind `?as=hardware`.)
- Measured eval results (`evals/results/latest.json`, `2026-12-16`, published on `/evals` and `/story#evals`): `bills.read` (62 bills: 50 synthetic + 12 real photos) 99.5% field accuracy (555/558), p50 4.1 s / p95 8.7 s, 8/8 faded caught with 0 faded guesses; `bills.real` (12 real handwritten, B2B & B2C photos) 96.3% field accuracy, p50 7.7 s / p95 14.6 s; `rules.answers` 30/30 (100% cited-or-"not sure", 6/6 trap refusal); `rules.compliance.answers` 18/18 (16 non-GST laws + 2 traps); `inbox.eval` 6/6 (pre-filter, extraction & injection safety); `rules.retrieval` 24/24; `rules.compliance` 16/16; `notices.math` 10/10; `notices.drafts` 10/10; `gauntlet` 6/6; `bills.key` 50/50; `voice.sarvam` 6/6 (EN/HI/KN STT + routing, all 12/12 eval suites passing).
- No customers, testimonials, logos of partners or press exist. Never fabricate them.

## Product Principles

1. Do the work, ask for the yes: the AI acts; a person approves anything that matters.
2. Never guess: unclear fields are asked about; unknown facts stay "not checked yet".
3. Meet owners where they are: WhatsApp, their language, voice, cheap phones.
4. Money first: always say how many rupees are saved or at risk.
5. Show your source: every number links to its bill, every rule answer to its law.

## Accessibility & Inclusion

Low-literacy and multilingual users: large readable type, Devanagari and Kannada scripts rendered well, icon + word labels, voice in and out, works on small cheap phones and slow networks, respects reduced motion, WCAG AA contrast.
