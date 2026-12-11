# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, Motion, next-intl. Postgres (Supabase) via Drizzle. Chosen by the user: TypeScript + Next.js, Lyzr AI for agents, Supabase, Meta WhatsApp Cloud API, Telegram, Sarvam voice, Vercel.

## Users

- **Owner**: runs a small GST-registered Indian business (shop, small factory, trader, transporter, service business just above the GST threshold). Often low on time, sometimes low literacy, often on a cheap Android phone with a weak network. Lives in WhatsApp. Speaks English, Hindi or Kannada (often mixed).
- **Accountant**: handles GST for many such businesses; the paying customer; grows by bringing clients and earns referral commission.
- **Transporter**: no account; opens one link on a phone to add a vehicle number.
- **JanAI Café Operator**: staff at a local JanAI Café who help a low-literacy or low-connectivity Owner who is physically present. Works in the mobile-first `/janai` workspace; cannot finish anything that matters without the Owner entering their PIN.
- **Evaluators**: hackathon judges (Tech4Bharat GAVS Hackathon 2026, Problem 3.1, team wrapchiktech) who must understand and believe the product within minutes.

## Product Purpose

"Send any bill. The AI clerk does the paperwork." Lekha.ai reads a small business's bills, protects its tax credit, prepares e-way bills and drafts monthly GST returns (GSTR-1 and GSTR-3B) for a person to approve. Success: owners get hours back, avoid fines, keep their tax credit; accountants serve more clients.

## Positioning

WhatsApp-first: everything works from WhatsApp alone, in the owner's own language, by photo, PDF or voice note, with no forms. Billing apps (Vyapar, Tally) make the owner type everything; Lekha.ai reads whatever the owner sends, warns early (money at risk, trucks that could be held) instead of showing reports, answers only from a dated, cited GST rule library, and never files anything without a person's approval.

## Operating Context

Owner chats with the bot (WhatsApp, Telegram, or the web chat). Bills arrive as photos, PDFs, forwarded documents and voice notes. Month-end: draft return built by tested code, every number linked to its bills, approved with a 4-digit PIN. Accountant uses a web console to review and approve many clients and to track referral earnings. The GST portal, NIC e-way bill system and filing are simulated and labelled SIMULATED.

## Capabilities and Constraints

- Seven Lyzr agents: Router, Reader, Verifier, Intake, Compliance Rules (49 dated rules), Notice Triage (DRC-01B / DRC-01C / ASMT-10 replies to review with an accountant), and Compliance Inbox (`hi@lekhaai.xyz` mail triage). A vision model reads documents via Reader/Verifier, and Sarvam handles voice. All tax arithmetic, dates, IMS states, e-way blocks, returns, and penalties are deterministic TypeScript code in `src/gst` and `src/compliance`, never the AI.
- Approval Gate: supplier reminders, accept/reject bill decisions, e-way bills and returns need a person's yes.
- No invented data (docs/adr/0001-no-invented-data.md): supplier filing status comes only from a real GSTR-2B upload, a person's mark, or the labelled Demo Business.
- Languages: English, Hindi, Kannada across bots and web.
- JanAI Café assisted mode (back in scope 2026-12-02; it is in the pitch deck and a Tech4Bharat judging criterion): lean `/janai` workspace, Owner PIN confirmation gate, and a WhatsApp/Telegram receipt to the Owner for every assisted action.

## Brand Commitments

- Name: Lekha.ai (bot persona "Lekha"). No existing logo; design an original wordmark and mark.
- Voice: absolutely simple English with common everyday words; no tax jargon without a plain explanation.
- Deck statistics may be shown as-is: owners spend 15–20 hours a month on paperwork; an accountant charges ₹1,500–3,000 per return; 8–12% of a micro-enterprise's yearly profit goes on compliance; about 2,00,000 mismatch notices a year (media reports).
- Pricing is shown labelled as early/pilot pricing: Owner free, optional Plus ₹299–499/month; Accountant ₹99–149 per client/month; referral: ₹200 when a referred business approves its first return + 20% of its Plus plan for 12 months.

## Evidence on Hand

- Hackathon deck: /home/chirag/Downloads/Lekha.AI_Tech4Bharat_Deck.pdf.
- Labelled Demo Business with 20 sample bills and 6 planted mistakes (scripts/seed.ts); sample bills at public/samples/.
- Targets (not yet measured results): read a bill in under 15 seconds, 90%+ field accuracy, every answer cited or marked "not sure".
- No customers, testimonials, logos of partners or press exist. Never fabricate them.

## Product Principles

1. Do the work, ask for the yes: the AI acts; a person approves anything that matters.
2. Never guess: unclear fields are asked about; unknown facts stay "not checked yet".
3. Meet owners where they are: WhatsApp, their language, voice, cheap phones.
4. Money first: always say how many rupees are saved or at risk.
5. Show your source: every number links to its bill, every rule answer to its law.

## Accessibility & Inclusion

Low-literacy and multilingual users: large readable type, Devanagari and Kannada scripts rendered well, icon + word labels, voice in and out, works on small cheap phones and slow networks, respects reduced motion, WCAG AA contrast.
