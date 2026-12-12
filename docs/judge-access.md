# Judge access: Telegram + web live, WhatsApp built and waiting on Meta

Decided 2026-12-04. Judges must be able to use the real Lekha on their own phone with no setup, and see that it is live (not mock data).

## Why WhatsApp is not on yet

Lekha is WhatsApp-first: India does business on WhatsApp, and every page still says so. WhatsApp is **built and working**; the only blocker is Meta, which reviews each business bot before it opens to everyone. Pages say **"Built, waiting on Meta"** in a positive tone (never "coming soon", never "why not"):

- Its free test number reaches only **5 phones** that we add by hand, and each must type a code.
- Opening to everyone means Meta **business verification** (company papers), a **reviewed display name** and **pre-approved message templates**. That takes weeks.
- Since January 2026 Meta has **tightened its rules for AI bots** on WhatsApp, so new AI bots get extra checks.

The WhatsApp code stays in the repo (`src/channels/whatsapp.ts`) behind `WHATSAPP_ENABLED=on`. Off by default.

## What judges get

| Door | How | Notes |
|---|---|---|
| Telegram | Scan the QR on the slide or `/try`, tap **Start** | Same engine, buttons, voice notes, PDFs |
| Web | Chat on `/try` or the landing page | Guest session, no login |
| Demo businesses | `/demo`, `/demo?as=owner` (and silent redirect from `?as=gauntlet`), `/demo?as=canteen`, `/demo?as=janai` | Labelled demo data (PIN `2468`) — *Vijaya Precision Works* is the default |
| Architecture & evals | `/story#architecture`, `/evals` (and `/judges` redirects to `/story#architecture`) | 7 Lyzr agents + deterministic TypeScript split, unit economics & live scorecard |
| Live screen | `/live` on the projector | Every real message arriving, names hidden, with reply time |

## Build list

1. `WHATSAPP_ENABLED` flag in `env.ts`; one helper (`whatsappOn`, `waStart`) in `src/lib/links.ts`; every `wa.me` bot link goes through it. Webhook ignores messages while off; `deliver` never picks WhatsApp while off. Telegram onboarding stops asking to link a WhatsApp number while off.
2. `WhatsAppWhy` (`src/components/WhatsAppNote.tsx`): a green WhatsApp circle with a "soon" dot beside the Telegram button, opening a calm 2-line "Built, waiting on Meta review" popover with a `<details>` toggle. Also rendered from `/try`, `/login`, the stack chip, final CTA, and the `/app` sidebar.
3. Landing: Telegram is the primary channel button that works today (`Start on Telegram`); WhatsApp shows "Built, waiting on Meta" / "Coming soon" in the hero, channel list, and final call to action. Final QR points to Telegram.
4. Login: "Log in with Telegram" copy (the code flow already works on Telegram).
5. `/try`: one page for judges — Telegram QR + button, web chat, the three demo businesses (`RoleCards`: *Vijaya Precision Works*, *Annapoorna Canteen & Mess*, *JanAI Café*), WhatsApp note, link to `/live`.
6. `/live` + `/api/live`: the last 30 incoming messages from all channels (kind, channel, language, reply time, masked person), and today's totals. Polls every 3 s. No message text is shown.

Customer-side links (`wa.me/?text=` to forward a reminder to a supplier from the owner's own WhatsApp) stay: they don't use a bot.

## Stage script (90 s)

1. Put `/live` on the projector. Show the `/try` QR.
2. Send a bill photo to the Telegram bot from the stage phone: it shows on `/live` with its reply time.
3. "Your turn": judges scan, send any bill (their lunch receipt works). Their messages appear on `/live`.
4. One line on WhatsApp: "Built for WhatsApp, where India does business. It's built and working; it switches on the moment Meta's review is done; today the same Lekha is live on Telegram and the web."

## Before the finale

- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` set on Vercel; `pnpm webhooks` run.
- `WHATSAPP_ENABLED` unset on Vercel.
- Test from a phone that has never used the bot: scan → Start → language → consent → send a bill.
