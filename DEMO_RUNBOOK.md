# Lekha.ai — demo runbook

Grand Finale: 27 December 2026. Everything below runs from the repo root.

## 1. One-time production setup (in this order)

Fill `.env.local` (or the Vercel project env) first: `DATABASE_URL` (Supabase, pgvector enabled), `SESSION_SECRET`, `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, `LLM_BASE_URL` + `LLM_API_KEY` + the `LLM_*` models (or `GEMINI_API_KEY`), `LYZR_API_KEY` (+ `LYZR_PROVIDER_ID` / `LYZR_MODEL` / `LYZR_CREDENTIAL_ID`), `SARVAM_API_KEY`, WhatsApp / Telegram keys, `QSTASH_TOKEN` + both `QSTASH_*_SIGNING_KEY`, `CRON_SECRET`, and `APP_URL` = the public URL.

```bash
pnpm install
pnpm db:push          # tables + append-only audit_log trigger (point DATABASE_URL at Supabase)
pnpm rules:seed       # dated GST rule library (32 rules) + embeddings (needs LLM_EMBED_MODEL or GEMINI_API_KEY)
pnpm lyzr:setup       # creates the 7 Lyzr agents, writes LYZR_AGENT_* into .env.local — copy them to Vercel
pnpm db:seed          # labelled demo business (Manjunath Hardware) + demo accountant
pnpm gauntlet         # second demo business (Vijaya Precision Works) + JanAI demo operator
vercel --prod         # deploy (or push to the branch Vercel builds); Vercel needs every key above
pnpm cron:schedule    # QStash runs /api/cron/tick every 5 minutes (needs the public APP_URL)
pnpm webhooks         # Telegram webhook + prints the WhatsApp webhook settings for Meta
```

**Host on Vercel.** The app also builds for Cloudflare Workers (`wrangler.jsonc`, `pnpm cf:preview`, `pnpm cf:deploy` to the `lekha-ai` Worker), but it isn't the deploy target: `@react-pdf` can't run on Workers (it compiles WebAssembly at runtime and reads font data from disk), so sale invoices and the demo reset fail there, and the 6.6 MB Worker needs the Workers Paid plan. `pnpm cf:build` strips `.env.local` values out of the bundle (OpenNext would otherwise ship them as fallbacks).

Check: open `APP_URL/mock-portal` and `APP_URL/demo` — both should load.

## 2. Keyed evaluation run (before the finale)

Needs `LLM_BASE_URL` or `GEMINI_API_KEY` (Lyzr optional — agents fall back to the LLM) and the local or production database.

```bash
pnpm eval:offline     # no keys: gauntlet 6/6, notice clocks 10/10, rule retrieval, 50-bill answer key
pnpm eval             # everything: + 50-bill read time & field accuracy, 30 GST questions, 10 notice drafts
pnpm eval -- --suite=bills.read --limit=10   # quick partial run
pnpm dev              # (separate terminal) needed for Promptfoo
pnpm eval:promptfoo   # same AI suites through Promptfoo 0.126.0
pnpm eval:view        # opens the Promptfoo dashboard
```

Results: `evals/results/latest.json` and `/ca/evals` (log in with `/demo?as=accountant`). Targets: field accuracy ≥ 90%, read time p95 < 15 s, no guessed faded fields, 100% cited-or-"not sure", 6/6 gauntlet.

**Real shop bills:** drop photos/PDFs in `evals/bills/real/` and describe each in `evals/bills/real/truth.json` (format in `evals/bills/real/README.md`; `null` = unreadable, so Lekha must ask). They are scored with the 50 synthetic SAMPLE bills. Only say "measured" in the pitch after a keyed run is on `/ca/evals`.

## 3. WhatsApp is off

WhatsApp stays switched off for judging (Meta's approval process is closed to hackathon teams; see `docs/judge-access.md`). Leave `WHATSAPP_ENABLED` unset on Vercel; set it to `on` only to turn the bot back on. Telegram needs `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` and `pnpm webhooks`.

## 4. Story mode

`/story` plays the narrated walkthrough (audio is pre-recorded in `public/story/voice/`). After editing any line in `src/story/script.ts` or `src/story/research.ts`, run `pnpm story:voice` and commit the new MP3s and `src/story/voice-manifest.json`. **Before the finale:** the "Who we talked to" chapter is a placeholder (`RESEARCH_IS_DRAFT = true` shows a Draft label); replace it with the team's real notes.

## 5. Stage day

**Within 5 hours of presenting** (the live consignment's 8-hour extension window is set to close 5 hours after a reset):

```bash
pnpm gauntlet         # resets ONLY Vijaya Precision Works + the JanAI operator; must print 6/6
pnpm portal:fail 0    # make sure no portal failure is armed
```

| Show | Open | Notes |
|---|---|---|
| Owner, 6-mistake gauntlet | `/demo?as=gauntlet` | Ask Lekha drawer: faded bill. Tax credit: ₹54,000 at risk, Kannada reminder, s.17(5) catering. Trucks: 190-day challan blocked, ₹1,80,000 s.129 exposure. |
| Accountant | `/demo?as=accountant` | Notices: DRC-01C, ₹10,800 via DRC-03, sign off. Questions. Client → return → Excel / Scrutiny ZIP. |
| JanAI Café | `/demo?as=janai` | Consent (Listen) → owner **café PIN `2468`** → photo/PDF/voice → save bill, send reminder, approve return (PIN each time). |
| Evals | `/ca/evals` | Latest run per suite vs targets. |
| Failure recovery | `/mock-portal` | **Fail next portal call** → approve a return (owner **return PIN `1234`**) → "approval kept" → **Run scheduler now** → filed. |
| Original demo | `/demo` | Manjunath Hardware, 20 bills, 6 classic mistakes. |
| Judges try it | `/try` (put its QR on the slide) | Telegram QR + web chat + demo businesses + "Why not WhatsApp?". |
| Live proof | `/live` on the projector | Every real message from Telegram and the web, names and text hidden, with reply time. |

PINs: café PIN **2468** (JanAI, gauntlet owner) · owner return PIN **1234** (approve & file in the owner app).

Failure demo without a demo login: set `DEMO_CONTROLS=on` (stage only), or from a terminal: `pnpm portal:fail` (arm 1), `pnpm portal:fail 2`, `pnpm portal:fail 0` (clear).

Everything from the government side shows the **SIMULATED MOCK GST PORTAL** badge. If something looks stale, press **Reset demo** in the banner (resets only that demo business).
