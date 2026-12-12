# Lekha.ai — AI compliance & GST clerk for Indian MSMEs
   
**Send any bill or forward a government email. The AI clerk does the paperwork.** Lekha reads a small business's bills (photo, PDF or voice note), tracks 33 statutory obligations beyond GST, protects tax credit, prepares e-way bills and drafts the monthly/quarterly GST return (GSTR-1 + GSTR-3B) for a person to approve. English, हिन्दी and ಕನ್ನಡ. Live today on **Telegram** and the **web app** (all sharing the same account and data); WhatsApp is built and ready behind `WHATSAPP_ENABLED=on` while waiting on Meta review (see `docs/judge-access.md`).

Tech4Bharat GAVS Hackathon 2026 · Problem 3.1 · Team wrapchiktech.

## What it does
| Feature | Where | Notes |
|---|---|---|
| Read any bill | Telegram, web, WhatsApp (off by default) | Lyzr **Reader** reads photos (OpenAI-compatible via `LLM_BASE_URL` or Gemini reads PDFs directly), Lyzr **Verifier** cross-checks key fields, and Lyzr **Intake** cleans up spoken/typed sales. Unclear fields are asked, never guessed. Owners can manually edit bill fields, undo, or override blocked credit with a reason. |
| Bill checks | all | Real GSTIN checksum, CGST/SGST vs IGST, totals, GST 2.0 rates (22 Sep 2025), duplicates, wrong buyer GSTIN, 30-Nov credit deadline, MSME Section 43B(h) 45-day payment tracking. |
| Credit Guard & 2026 IMS | all | Tax credit per bill, supplier filing status from a **GSTR-2B upload** or portal/demo fetch (never guessed), interactive **2026 IMS Inbox** (Accept / Reject / Pending) and credit-note reversal declarations, supplier trust score, and a polite supplier reminder the owner approves and forwards. |
| Truck Shield | all | Sales > ₹50,000 → e-way bill draft, driver adds the vehicle number on a bilingual one-field link (`/t/[token]`), 180/360-day base-document limit, Rule 138(10) validity, 8-hour expiry alert & s.129 exposure. Generation is **simulated** and labelled. |
| Monthly / QRMP return | all | GSTR-3B + GSTR-1 built by deterministic TypeScript (s.49 / Rule 88A set-off), every number links to its bills, **gst.gov.in filing guide** with copyable box amounts, PDF + portal-format GSTR-1 JSON + Tally/Excel/Compliance Pack ZIP, approve with a 4-digit PIN. Filing is **simulated**. |
| Make a sale bill | all | "Sold 40 bags cement to Ravi for ₹62,000 plus GST" (typed or spoken) → GST tax invoice PDF. |
| Ask compliance questions | all | Lyzr **Compliance Rules** agent answers only from a dated, sourced rule library (49 rules: GST plus income tax, TDS, PF/ESI, labour codes, professional tax, FSSAI, company law, MSME 43B(h), IEC), or says "not sure" (linking official portals for licensing or recommending a qualified CA for tax). |
| **Compliance** | web + Telegram/WhatsApp | Seven questions → the business's own list of 34 statutory obligations to file, pay and renew beyond GST (income tax, TDS, PF, ESI, Karnataka PT, annual FoSCoS fee, FSSAI Form D-1 for manufacturers, ROC/LLP, IEC, licences), each with its legal source and penalty. Owners can add custom reminders, reschedule, pause/resume alerts, and undo. Returns filed in Lekha close their tasks. Details: `docs/compliance.md`. |
| **Compliance inbox** | `hi+<code>@lekhaai.xyz` | Owners forward (or auto-forward) tax mail and vendor PDFs to their dedicated address (`hi+<code>@lekhaai.xyz`). Deterministic filters drop OTPs and bulk marketing mail before AI runs. The Lyzr **Compliance Inbox** agent says what it is, what to do and by when, adds the date to the list, closes a task when a mail proves it was done, sends attached vendor bills to Bills with one tap, and records licences. Non-compliance mail is deleted immediately after reading. |
| Notice help | all | DRC-01B / DRC-01C / ASMT-10 → **Notice Triage** agent: 7-day (or 30-day) countdown, Rule 59(6) warning, lawful explanations found in the books vs DRC-03 amount, Part B / ASMT-11 draft to review with an accountant. Other notices: what it is, 3 steps, deadline, with sources. |
| Voice | Telegram, web, WhatsApp | Sarvam speech-to-text (`saaras:v4`) in, Bulbul (`bulbul:v4-flash`) voice replies out. |
| Your data | all | Plain consent, `delete` erases everything, `export` sends a ZIP. |

## Architecture
```
Telegram (grammY Api)  ────┐
Web chat + dashboard  ─────┼─► webhooks ─► queue (QStash, or in-process `after`) ─► engine ─► 7 Lyzr agents (LLM fallback)
WhatsApp (optional flag) ──┘                                                        │
                                Postgres (Drizzle, pgvector) · Supabase Storage · outbox + retries · audit log
```
- `src/engine/` — one conversation engine for every channel (`flows/*`: `onboarding`, `bills`, `credit`, `eway`, `returns`, `ask`, `g2b`, `sale`, `notices`, `compliance`, `account`).
- `src/channels/` — Telegram and WhatsApp (gated by `WHATSAPP_ENABLED=on`) adapters (buttons, lists, links, documents, voice).
- `src/agents/` — 7 Lyzr agents defined once in `defs.ts` (`router`, `intake`, `rules`, `noticeTriage`, `inbox`, `reader`, `verifier`); `pnpm lyzr:setup` creates/syncs them in Lyzr Studio. Credit Guard, Truck Shield, Returns, and Compliance Calendars run in deterministic TypeScript (`src/gst/`, `src/compliance/`). If an agent isn't configured or Lyzr fails, the same instructions run on an OpenAI-compatible LLM (`LLM_BASE_URL`, e.g. OpenRouter) or Gemini (`src/agents/llm.ts`).
- `src/gst/` & `src/compliance/` — pure, tested tax and statutory calendar logic (`pnpm test`): IMS, s.17(5), Rule 37, e-way 180/360-day + 8-hour window, s.129, notices, return pre-flight, QRMP, vendor trust, and 33 compliance obligations.
- `src/portal/` — the one swappable connector to the (simulated) GST portal (`generateEwayBill`, `extendEwayBill`, `fileGstr1`, `fileGstr3b`, `fetchGstr2b`, `recomputeGstr2b`, `replyNotice`); everything from it carries the **SIMULATED MOCK GST PORTAL** badge.
- Decisions: `GLOSSARY.md`, `docs/adr/`, `DESIGN.md`, `PRODUCT.md`.

## Run it
```bash
pnpm install
cp .env.example .env.local        # fill in keys (see below)
pnpm db:push                       # create tables (Postgres with pgvector) + append-only audit_log trigger
pnpm rules:seed                    # 49-rule GST & MSME compliance library (+ embeddings when LLM_EMBED_MODEL or GEMINI_API_KEY is set)
pnpm bills:embed                   # re-embed saved bills after changing the embedding model
pnpm db:seed                       # labelled demo businesses (Vijaya Precision Works + Annapoorna Canteen)
pnpm gauntlet                      # flagship demo business (Vijaya Precision Works) with 6-mistake gauntlet + JanAI operator (+ 6/6 check)
pnpm lyzr:setup                    # create/sync the 7 Lyzr agents, writes their IDs to .env.local
pnpm dev                           # http://localhost:3000
pnpm webhooks                      # register Telegram webhook, print WhatsApp webhook settings
pnpm cron:schedule                 # QStash: run /api/cron/tick every 5 minutes (needs a public APP_URL)
```
Keys: `LLM_BASE_URL` + `LLM_API_KEY` + `LLM_MODEL` (OpenAI-compatible, e.g. OpenRouter; see `.env.example` for vision/draft/fallback/embedding models) or `GEMINI_API_KEY`, `LYZR_API_KEY` (+ `LYZR_PROVIDER_ID`/`LYZR_MODEL`/`LYZR_CREDENTIAL_ID` matching your Lyzr account), `SARVAM_API_KEY`, `DATABASE_URL` (Supabase), `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (bill files; without them files go to `./storage`), Telegram (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`), optional WhatsApp (`WHATSAPP_ENABLED=on`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_DISPLAY_NUMBER`), optional Compliance Inbox (`INBOX_ADDRESS`, `INBOX_IMAP_*`, `INBOX_PLUS_ADDRESSING`), optional QStash (`QSTASH_URL`, `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY`), `CRON_SECRET`, `APP_URL`.

For local webhooks, expose the dev server (e.g. `cloudflared tunnel --url http://localhost:3000`) and set `APP_URL` to that URL.

## Judge walkthrough (2 minutes)
0. **Story mode** (`/story`, or the button in the header): a narrated walkthrough starting with informal discovery interviews (a pre-launch packaged food brand with ₹0 sales, a campus canteen and hostel mess, workshop owners, and drivers), followed by one month at *Vijaya Precision Works*, the six problems Lekha catches, and a **For Judges** act (`/story#architecture`) covering architecture, recorded evals, and unit economics. Voiced with Sarvam Bulbul static MP3s; the highlighter reads along. `/story?read=1` is the same on one page. Details: `docs/story-mode.md`.
1. Open `/` and tap **ಕನ್ನ** or **हिं**: the whole page and the live chat change language.
2. **Try it right here**: send a sample bill; Lekha reads it, asks what it can't see, checks it.
3. Open **See the demo** (`/demo`): *Demo: Vijaya Precision Works*, 20 sample bills with 6 planted mistakes (IGST on a same-state bill, a duplicate, a bill for another GSTIN, totals that don't add up, a 12% rate after GST 2.0, a big sale with no e-way bill).
4. **Return** → follow the **gst.gov.in filing guide** or approve with demo PIN `2468` → simulated reference. **Trucks** → copy the driver's link, open it on a phone.
5. `/demo?as=canteen` → *Annapoorna Canteen & Mess* (annual FoSCoS fee & deemed suspension risk, 12-staff ESI, Section 43B(h) supplier bill).
6. `/mock-portal` shows everything the government side did, all marked SIMULATED.
7. **Compliance** (second tab): Vijaya Precision Works' dated list beyond GST, a TDS deadline that came from a forwarded TRACES mail, ESI closed by an ESIC mail, the Factories Act licence renewal, plus custom reminders and pause/resume controls. **Inbox** shows the mails as Lekha read them (OTPs and promo mail are dropped deterministically before AI).

## The 6-mistake gauntlet (live pitch)
Run `pnpm gauntlet` right before the pitch. It resets **only** *Demo: Vijaya Precision Works* (a Peenya machine shop, 20 bills) and prints `6/6 planted mistakes caught`. Dates are relative to the moment you run it.
1. `/demo?as=owner` (or `?as=gauntlet`) → **Home / Bills / Credit**: a faded bill (Sri Ganesh Hardware) — the invoice number couldn't be read and a second check disagreed on CGST/SGST, so Lekha **asks** instead of guessing.
2. **Tax credit**: Hosur Castings hasn't filed — **₹54,000 credit at risk**; the reminder (English + Kannada) waits for the owner's OK; **2026 IMS Inbox** lets the owner Accept / Reject / mark Pending on confirmed bills.
3. Annapoorna Caterers' staff lunch — **blocked credit, CGST Act s.17(5)(b)(i)**, kept out of the return unless an exception is claimed with a reason.
4. **Trucks**: a job-work delivery challan dated **190 days** ago — **e-way bill refused** (180-day rule, 1 Jan 2025).
5. **Trucks**: a live consignment to Pune with **₹90,000 IGST** inside the **8-hour extension window** — **₹1,80,000 s.129 exposure**; the scheduler also sends the alert.
6. **Ask Lekha / Notices**: a **DRC-01C** for an earlier month — ₹30,800 in the notice, ₹20,000 explained from the books (reverse charge + a timing difference), **₹10,800 via DRC-03**, 7-day clock and Rule 59(6) warning, Part B draft ready for CA review.

**JanAI Café (assisted mode, one click):** open `/demo?as=janai` — the demo café operator, helping the gauntlet owner. Demo **owner PIN: `2468`** (unified across owner demo and JanAI Café).
1. Consent screen in the owner's language (Kannada), **Listen** reads it aloud with Sarvam Bulbul (text only if `SARVAM_API_KEY` is not set) → owner agrees with their PIN.
2. **Owner enters PIN to start** the visit (valid 12 hours for capturing bills) → **Photo / PDF / Voice** — offline captures wait on the phone and sync when the network is back.
3. Fill the faded bill's number → **save with PIN**; **Approve and send** the supplier reminder (lands on the owner's phone to forward); **Approve and file** the return — each needs the owner's PIN again. Five wrong PINs lock the business for 15 minutes.
4. The owner gets a receipt on their own Telegram/WhatsApp for every step (demo owner: in their Ask Lekha chat). Every row in `audit_log` names the operator (`janai_operator`), the owner (`on_behalf_of`), `owner_pin` and the time it was verified.

**Failure recovery:** on `/mock-portal` (signed in as a demo user) press **Fail next portal call**, approve a return with PIN `2468` — Lekha says the portal didn't answer and keeps the approval — then press **Run scheduler now** (or wait ≤5 minutes): it's filed and the owner is told. Same from the terminal: `pnpm portal:fail` (`pnpm portal:fail 0` to clear). Set `DEMO_CONTROLS=on` to show the controls without a demo session.

## Tier 2: QRMP, supplier trust, Compliance Pack, evals
- **QRMP:** set *Monthly / Quarterly (QRMP)* on the Return page, in chat (menu → More) or at JanAI onboarding. Quarterly filers get one return per quarter (GSTR-1 by the 13th, GSTR-3B by the 22nd/24th by State), PMT-06 and optional IFF reminders in months 1–2, and quarterly GSTR-2B / IMS deemed acceptance.
- **Supplier trust:** GREEN / AMBER / RED from GSTR-2B evidence only (on time, late, missing); *Insufficient data* under 3 bills. Labelled as demo data on demo businesses. Shown on the Credit Guard card, the bill page and Tax credit → Suppliers.
- **Compliance Pack exports** (home & return pages): *Excel registers (Tally layout)* and the *Compliance Pack* (ZIP: `tally_vouchers.xml`, Excel registers + CSV, source bills, IMS decisions and credit-note reversals, s.17(5) flags and overrides, dated rule citations, notice drafts, audit log, return JSON with SIMULATED refs).
- **Evals:** `pnpm eval:offline` (no keys: gauntlet 6/6, notice clocks/reconciliation 10/10, rule retrieval 24/24, compliance beyond GST retrieval 16/16, 50-bill answer key 50/50) · `pnpm eval` (adds 50-bill read time & field accuracy, real-photo slot `evals/real_photos/` via `bills.real`, 30 rule questions incl. 6 out-of-scope traps, 10 notice drafts — runs when `LLM_BASE_URL` or `GEMINI_API_KEY` is set, otherwise SKIPPED) · `pnpm eval:promptfoo` + `pnpm eval:view` (same AI suites in Promptfoo, needs the dev server) · results on `/evals` and `/story#architecture` (saved in `evals/results/latest.json`). The 50 bills are synthetic SAMPLE documents generated from a fixed seed; add real shop photos to `evals/real_photos/` for a field benchmark.
- **Tests:** `pnpm test` runs Vitest unit/parity suites (`tests/*.test.ts`), and Playwright E2E specs live in `tests/e2e/full-app.spec.ts`.

## Honesty rules (see `docs/adr/0001-no-invented-data.md`)
Real bills are processed for real. A supplier's filing status comes only from a GSTR-2B upload, a person's mark, or the labelled demo data — otherwise it says "not checked yet". E-way bill numbers and filing receipts come from the mock portal and are labelled SIMULATED everywhere.

## Notes
- The free Meta test number can only message 5 registered numbers; the Telegram bot and the in-page chat are open to anyone.
- Proactive WhatsApp messages outside the 24-hour window need approved templates; Lekha retries through the outbox and switches to Telegram when it can.
