# Lekha.ai — demo runbook

Grand Finale: 27 December 2026. Everything below runs from the repo root.

## 1. One-time production setup (in this order)

Fill `.env.local` (or the Vercel project env) first: `DATABASE_URL` (Supabase, pgvector enabled), `SESSION_SECRET`, `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, `LLM_BASE_URL` + `LLM_API_KEY` + the `LLM_*` models (or `GEMINI_API_KEY`), `LYZR_API_KEY` (+ `LYZR_PROVIDER_ID` / `LYZR_MODEL` / `LYZR_CREDENTIAL_ID`), `SARVAM_API_KEY`, Telegram keys (and optional WhatsApp keys, keeping `WHATSAPP_ENABLED` unset unless Meta approval is active), optional Compliance Inbox IMAP (`INBOX_ADDRESS`, `INBOX_IMAP_*`, `INBOX_PLUS_ADDRESSING`), `QSTASH_URL` + `QSTASH_TOKEN` + both `QSTASH_*_SIGNING_KEY`, `CRON_SECRET`, and `APP_URL` = the public URL.

```bash
pnpm install
pnpm db:push          # tables + append-only audit_log trigger (point DATABASE_URL at Supabase)
pnpm rules:seed       # 49-rule GST & MSME compliance library + embeddings (needs LLM_EMBED_MODEL or GEMINI_API_KEY)
pnpm lyzr:setup       # creates/syncs the 7 Lyzr agents, writes LYZR_AGENT_* into .env.local — copy them to Vercel
pnpm db:seed          # labelled demo businesses (Vijaya Precision Works + Annapoorna Canteen & Mess)
pnpm gauntlet         # flagship demo business (Vijaya Precision Works) + JanAI demo operator
vercel --prod         # deploy (or push to the branch Vercel builds); Vercel needs every key above
pnpm cron:schedule    # QStash runs /api/cron/tick every 5 minutes (needs the public APP_URL)
pnpm webhooks         # Telegram webhook + prints the WhatsApp webhook settings for Meta
```

**Host on Vercel.** The app also builds for Cloudflare Workers (`wrangler.jsonc`, `pnpm cf:preview`, `pnpm cf:deploy` to the `lekha-ai` Worker), but it isn't the deploy target: `@react-pdf` can't run on Workers (it compiles WebAssembly at runtime and reads font data from disk), so sale invoices and the demo reset fail there, and the 6.6 MB Worker needs the Workers Paid plan. `pnpm cf:build` strips `.env.local` values out of the bundle (OpenNext would otherwise ship them as fallbacks).

Check: open `APP_URL/mock-portal` and `APP_URL/demo` — both should load.

## 2. Keyed evaluation run (before the finale)

Needs `LLM_BASE_URL` or `GEMINI_API_KEY` (Lyzr optional — agents fall back to the LLM) and the local or production database.

```bash
pnpm eval:offline     # no keys: gauntlet 6/6, notice clocks 10/10, rule retrieval 24/24, compliance retrieval 16/16, 50-bill answer key 50/50
pnpm eval             # everything: + 50-bill read time & field accuracy, real_photos slot, 30 GST questions, 10 notice drafts
pnpm eval -- --suite=bills.read --limit=10   # quick partial run
pnpm dev              # (separate terminal) needed for Promptfoo
pnpm eval:promptfoo   # same AI suites through Promptfoo 0.126.0
pnpm eval:view        # opens the Promptfoo dashboard
```

Results: `evals/results/latest.json`, `/evals`, and `/story#architecture`. Targets: field accuracy ≥ 90%, read time p95 < 15 s, no guessed faded fields, 100% cited-or-"not sure", 6/6 gauntlet.

**Real shop bills:** drop photos/PDFs in `evals/real_photos/` (or legacy `evals/bills/real/`) and describe each in `truth.json` (format in `evals/real_photos/README.md`; `null` = unreadable, so Lekha must ask). Run `pnpm eval -- --suite=bills.real` (or `pnpm eval` to include them). Only claim real-photo accuracy after a keyed run is published on `/evals` and `/story#architecture`.

## 3. WhatsApp is off

WhatsApp stays switched off for judging (Meta's approval process is closed to hackathon teams; see `docs/judge-access.md`). Leave `WHATSAPP_ENABLED` unset on Vercel; set it to `on` only to turn the bot back on. Telegram needs `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` and `pnpm webhooks`.

## 4. Story mode

`/story` plays the narrated walkthrough across the shop story and the **For Judges** act (audio is pre-recorded in `public/story/voice/`). Informal discovery interview notes live in `src/story/research.ts`. After editing any line in `src/story/script.ts` or `src/story/research.ts`, run `pnpm story:voice` and commit the new MP3s and `src/story/voice-manifest.json`.

## 5. Stage day

**Within 5 hours of presenting** (the live consignment's 8-hour extension window is set to close 5 hours after a reset):

```bash
pnpm gauntlet         # resets ONLY Vijaya Precision Works + the JanAI operator; must print 6/6
pnpm portal:fail 0    # make sure no portal failure is armed
```

| Show | Open | Notes |
|---|---|---|
| Owner, 6-mistake gauntlet | `/demo?as=owner` (or `?as=gauntlet`) | Home / Bills: faded bill (`needs_info`) + inline manual edit. Tax credit: ₹54,000 at risk, Kannada reminder, s.17(5) catering, 2026 IMS Inbox, GSTR-2B demo fetch/upload. Trucks: 190-day challan blocked, ₹1,80,000 s.129 exposure. Return: gst.gov.in filing guide, PIN `2468`, Compliance Pack ZIP & Excel registers. Compliance: custom reminders, pause toggle, TRACES/MSME 43B(h)/EPFO inbox. |
| Canteen demo | `/demo?as=canteen` | *Annapoorna Canteen & Mess*: FSSAI annual FoSCoS fee & deemed suspension risk, 12-staff ESI (PF not required), Section 43B(h) supplier bill. |
| JanAI Café | `/demo?as=janai` | Assisted compliance (CSC / typing shop / kiosk): Consent (Listen) → owner **PIN `2468`** → photo/PDF/voice → save bill, send reminder, approve return (PIN each time). |
| Architecture & evals | `/story#architecture` and `/evals` | 7 Lyzr agents + deterministic TypeScript split, unit economics & live scorecard (`evals/results/latest.json`). |
| Failure recovery | `/mock-portal` | **Fail next portal call** → approve a return (unified demo **PIN `2468`**) → "approval kept" → **Run scheduler now** → filed. |
| Flagship demo | `/demo` | *Vijaya Precision Works*, 20 bills, 6 classic mistakes, Compliance calendar & Inbox. |
| Judges try it | `/try` (put its QR on the slide) | Telegram QR + web chat + demo businesses + "Why not WhatsApp?". |
| Live proof | `/live` on the projector | Every real message from Telegram and the web, names and text hidden, with reply time. |

Unified demo PIN: **`2468`** across all owner demos and JanAI Café.

Failure demo without a demo login: set `DEMO_CONTROLS=on` (stage only), or from a terminal: `pnpm portal:fail` (arm 1), `pnpm portal:fail 2`, `pnpm portal:fail 0` (clear).

Everything from the government side shows the **SIMULATED MOCK GST PORTAL** badge. If something looks stale, press **Reset demo** in the banner (resets only that demo business).
