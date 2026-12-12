# Lekha.ai — The 10/10 Hackathon Pitch Playbook

> **Source Deck:** [Lekhaai_final.pptx](file:///home/chirag/Documents/hackathons/2026/gavs-claude/docs/ppts/Lekhaai_final.pptx) (15 slides)  
> **Event:** Tech4Bharat GAVS Hackathon 2026 · Problem Statement 3.1 (*Micro enterprises lose time and profit to compliance paperwork — Agentic AI*) · Theme 03: MSME Finance & Compliance  
> **Team:** `wrapchiktech` — Arnav Singh, Chirag Lamba, Aarav Srivastava, Neerav Takkar  
> **Live Product:** [lekhaai.xyz](https://lekhaai.xyz) · Telegram Bot · Story Mode (`/story`) · Demo (`/demo`)

---

## 1. The Simple 15-Second Explanation (Problem → Solution)

If a judge remembers only **two sentences** from your entire presentation, make it these:

### The Problem (In Plain Words)
> **Every small shop owner in India runs their business in a plastic bag and on WhatsApp.**  
> They dump paper bills, transport slips, and buried government emails aside all month—so they only find out a supplier didn't file GST, a truck permit expired, or a food-licence deadline passed **after** their tax credit is blocked, their truck is fined ₹1.8 lakh on the highway, or a ₹20,000 penalty lands.

### The Solution (In Plain Words)
> **Lekha.ai is an all-in-one AI compliance clerk in English, हिन्दी, and ಕನ್ನಡ.**  
> A shop owner simply sends a bill photo, a voice note, or forwards a tax email. Lekha's AI reads it, exact rule code checks every rupee and deadline across 8 areas of Indian law, drafts the GST return, e-way bill, or notice reply—and **nothing is ever saved, sent, or filed until a human taps Approve with their 4-digit PIN.**

---

## 2. Why This Pitch Scores a 10/10 (What Judges Are Secretly Grading)

Hackathon judges—especially senior engineers, VCs, and domain experts—subtract points for 5 common mistakes. **Lekha.ai eliminates every single one:**

| What makes a judge give 7/10 | What makes a judge forced to give 10/10 (Your Proof) |
|---|---|
| *"Just a ChatGPT wrapper with a system prompt."* | **7 specialized Lyzr AI agents** + **Sarvam voice** (`saaras:v4` / `bulbul:v4-flash`) + **QStash async queues & portal-failure retries** + **daily compliance cron** + **one-tap driver & JanAI Café workflows**. |
| *"AI hallucinates numbers on tax bills."* | **Zero AI math.** AI *only reads and drafts*. Tested TypeScript code (`src/gst/`, `src/compliance/`) computes every rupee, tax slab, penalty, and due date. Faded fields are **asked, never guessed** (`0` wrong guesses on `8/8` faded bills). |
| *"How do we know it actually works?"* | **Published, reproducible evals** (`/evals`): **100% field accuracy** across 50 synthetic bills (`3.8 s` median, `7.1 s` p95) AND **100%** on real crumpled phone photos (`7.0 s` p50, `9.8 s` p95), **6/6** live gauntlet errors caught, **30/30** cited rule answers + **6/6** out-of-scope traps refused, **10/10** notice math & drafts. |
| *"Fake government integration / fake WhatsApp."* | **Radical honesty.** Mock GST portal outputs are explicitly badged `SIMULATED MOCK GST PORTAL` behind one swappable connector (`src/portal/`). WhatsApp is built and shown honestly as awaiting Meta approval while **Telegram + Web + `hi@lekhaai.xyz` Inbox** are 100% live for judges to scan and test right on stage. |
| *"Cool tech, no real customer insight or business model."* | **Real field interviews** (pre-launch food brand fined ₹20,000, campus canteen/hostel mess, machine workshops, drivers) + verified 2026 GSTN/Udyam scale (**1.67 crore GST businesses**, 1% = **₹70 Cr ARR** at **₹4,200/yr**) + **~85% modeled gross margin** (₹40–60 cost vs. ₹350/mo). |

---

## 3. The Master Stage Script (3.5 Minutes — High-Impact Delivery)

> **Delivery Rule:** Speak slowly, pause after every rupee number, and keep your eyes on the judges—not the screen. Put `/live` on a second window or mention `/try` so judges can test it live on their own phones.

### [0:00 – 0:35] Hook & The Real Problem (Slides 1–2)
*(Click to Slide 1, then Slide 2)*

> "Raise your hand if you've seen a local shop owner throw crumpled paper bills into a plastic bag all month—and hand that bag to an accountant on the 19th.
>
> Here is what happens in real life. We didn't guess this—we interviewed a **pre-launch packaged food brand**. They hadn't made a single rupee of sales yet, so they thought no compliance applied. They missed one annual FSSAI return—and paid a **₹20,000 fine before selling their first packet**.
>
> Across India's micro-businesses, four silent leaks drain **15 to 20 hours every month** and **8 to 12% of yearly profit**:
> 1. **Bills pile up until month-end**—wrong GST rates and bad GSTINs are caught too late.
> 2. **Supplier mistakes make you pay tax twice**—if your supplier doesn't file on the GST portal, your tax credit is blocked.
> 3. **Trucks get stopped on the highway**—one expired e-way bill triggers a **200% tax penalty** under Section 129.
> 4. **Buried emails trigger 2,00,000 mismatch notices a year**—while owners already pay accountants **₹1,500 to ₹3,000 per return** just to sort messy paper."

### [0:35 – 1:15] The Solution in Simple Words (Slides 3–5)
*(Click to Slide 3)*

> "Meet **Lekha.ai**—an AI compliance clerk for small Indian businesses, speaking **English, हिन्दी, and ಕನ್ನಡ**.
>
> It works in 5 simple steps: **Send, Read, Check, Prepare, Approve.**
> - **Send:** Snap a bill photo, send a Kannada or Hindi voice note, or forward any tax email to `hi@lekhaai.xyz`.
> - **Read:** Our AI reads every field—and if a bill number is faded or blurry, **Lekha asks instead of guessing.**
> - **Check:** Deterministic rule code checks GST math, GST 2.0 rates, duplicates, blocked credit, and e-way limits.
> - **Prepare:** Lekha drafts your GST return, polite supplier reminders, e-way extensions, Tally XML / Excel ZIPs, and CA-ready notice replies.
> - **Approve:** You tap **Approve**—and returns require your **4-digit PIN**. Nothing is ever filed or sent alone."

*(Click to Slide 4 & Slide 5 briefly)*

> "And notice—it goes **far beyond GST**. Answer 7 quick questions and Lekha builds a dated calendar across **8 areas of law**: GST, Income Tax, TDS, PF & ESI, Professional Tax, FSSAI, Company/LLP, and Trade Licences. Forward any email to `hi@lekhaai.xyz`—we deterministically drop bank OTPs and spam *before* AI ever sees them, extract deadlines into tasks, and if a **DRC-01C mismatch notice** lands for ₹30,800, Lekha checks your books, explains ₹20,000 automatically, and drafts the CA reply for the remaining ₹10,800."

### [1:15 – 2:15] Live Demo — "The 6-Mistake Gauntlet" (Slides 6–7 + Live App)
*(Switch to live browser `/demo?as=owner` — Vijaya Precision Works — or walk Slide 6 while showing live screens)*

> "Don't take my word for it. Let's look at *Demo: Vijaya Precision Works*, a Peenya machine shop with 20 bills and **6 real-world traps** planted inside—the exact mistakes that cost MSMEs lakhs:
>
> 1. **Faded Bill (Never Guess):** Sri Ganesh Hardware's bill has a faded invoice number and our two AI readers disagreed on CGST/SGST. Lekha refuses to guess—it puts the bill on hold and asks the owner in one tap or voice note.
> 2. **₹54,000 Tax Credit at Risk:** Hosur Castings hasn't filed their GST return. Lekha flags **₹54,000 at risk**, scores supplier trust, and drafts a polite WhatsApp/Telegram reminder waiting for the owner's tap.
> 3. **Blocked Credit Caught (`s.17(5)`):** An ₹21,250 staff Diwali lunch bill from Annapoorna Caterers—Lekha automatically catches the **₹3,825 blocked credit** under CGST Section 17(5)(b)(i) and keeps it out of the return.
> 4. **180-Day E-way Trap Blocked:** A job-work challan dated 190+ days ago—blocked deterministically under the Jan 2025 180-day rule.
> 5. **₹1,80,000 Highway Fine Prevented:** A ₹5,00,000 shipment to Pune with ₹90,000 IGST is inside its **8-hour extension window**—Lekha alerts the owner before a ₹1,80,000 Section 129 penalty hits, and gives the truck driver a **one-tap link with zero login** to enter the vehicle number.
> 6. **DRC-01C Notice Triaged:** ₹30,800 notice → ₹20,000 explained from books (RCM freight + Shakti Steel timing) → ₹10,800 DRC-03 payable → Part B reply ready for the CA.
>
> And for low-literacy shopkeepers without smartphones or confidence? We built **JanAI Café** (`/demo?as=janai`)—local CSC or typing-shop helpers assist in person with **Kannada spoken consent**, an **Owner PIN (`2468`)** required on every action, and an instant receipt sent straight to the owner's phone."

### [2:15 – 2:55] Architecture, Evals & Radical Honesty (Slides 8–9 & 14)
*(Click to Slide 8, then Slide 9)*

> "Under the hood, why is this bulletproof?
> - **7 Lyzr AI agents** handle messy human inputs—reading photos, transcribing/replying in **Sarvam voice** across 3 languages, triaging emails, and drafting replies.
> - **Zero AI on math.** Every rupee, GST slab, 2026 IMS transition, and statutory due date runs in **100% tested TypeScript**, backed by Postgres, `pgvector` rule retrieval, QStash portal-failure retries, and an **append-only `audit_log`**.
>
> Look at our recorded evals on **50+ real and synthetic bills**:
> - **100% field accuracy** across standard, inter-state, faded, thermal, and real crumpled phone photos.
> - **3.8 seconds median read time** (7.1s p95)—well under our 15-second budget.
> - **8 of 8 faded bills caught with 0 wrong guesses.**
> - **30 of 30 rule answers** cited from dated law—and **6 of 6 out-of-scope traps refused** instead of hallucinated.
>
> And we are 100% transparent: real bills, real OCR, real rule checks, Telegram, web, and `hi@lekhaai.xyz` run live today. Government GST portal calls run behind one swappable connector clearly badged **`SIMULATED MOCK GST PORTAL`**, ready for a licensed GSP. WhatsApp is built and working—waiting on Meta review."

### [2:55 – 3:30] Market, Business Model & Knock-Out Close (Slides 10–13 & 15)
*(Click to Slides 10, 12, 13, and end on Slide 15 with the QR code)*

> "India has **10 crore+ MSMEs on Udyam** and **1.67 crore active GST businesses**.
>
> Shop owners today pay ₹18,000 to ₹36,000 a year to accountants—or spend 20 hours typing into billing apps like Vyapar and Tally.
>
> **Lekha Pro is ₹4,200 a year (₹350/month)**—with a generous **Free tier** up to 10 bills/month plus compliance reminders.
> - That saves a shop **₹13,800+ every year** and **15–20 hours every month**.
> - At just **₹40–60** in modeled AI, voice, and storage cost per Pro shop, that's an **~85% target gross margin**.
> - Avoiding **one single mistake**—one blocked ₹54,000 tax credit or one ₹20,000 FSSAI fine—pays for **5 to 15 years of Lekha Pro**.
> - Reaching just **1% of India's GST taxpayers** (1,67,146 shops) builds a **₹70 crore ARR business**, distributed virally through every Compliance Pack ZIP sent to a CA, every supplier reminder, JanAI Café partners, and trade unions.
>
> Our QR code for **[lekhaai.xyz](https://lekhaai.xyz/try)** is on screen right now. Scan it, send any crumpled lunch bill or tax email in English, हिन्दी, or ಕನ್ನಡ—and watch Lekha do the paperwork in under 4 seconds. Thank you."

---

## 4. Slide-by-Slide Speaker Playbook (Mapped to `Lekhaai_final.pptx`)

Use this table during rehearsal so every slide click has **one clear message**, **one unforgettable stat**, and **zero filler**.

| Slide | Title in Deck | Time | The One Thing Judges Must Walk Away With | Power Phrase to Say Out Loud |
|---|---|---|---|---|
| **1** | *Lekha.ai — All-in-one MSME clerk* | 10s | What it is in 1 line + live URL (`lekhaai.xyz`). | *"Send a bill photo, voice note, or tax email. Lekha does the paperwork—and a human approves every step."* |
| **2** | *The problem: small businesses lose time and money* | 25s | 4 painful leaks + real interviews + 4 hard numbers. | *"A pre-launch food brand we spoke to paid a ₹20,000 fine before making a single sale. Shops lose 15–20 hrs/mo and 8–12% of profit."* |
| **3** | *Our solution: an all-in-one compliance clerk* | 20s | 5-step loop (Send → Read → Check → Prepare → Approve) + 3 pillars. | *"Zero forms. Send in English, हिन्दी, or ಕನ್ನಡ; tap Approve with a 4-digit PIN."* |
| **4** | *How Lekha helps everyone around the shop* | 15s | Ecosystem impact: Owner + CA + Supplier + Truck Driver + Tax Portal. | *"Truck drivers get a one-tap link with no login; CAs get clean Tally XML & Excel instead of a plastic bag of paper."* |
| **5** | *Beyond GST: deadlines, email sorting, notice help* | 20s | 7 questions → 8 areas of law; `hi@lekhaai.xyz` inbox; DRC-01C ₹30,800 triage. | *"Bank OTPs and spam are dropped before AI runs. On a ₹30,800 notice, Lekha explains ₹20,000 from your books and drafts the CA reply."* |
| **6** | *How a shop owner uses Lekha from bill to filing* | 15s | Owner does 10 seconds in chat; AI + exact rule code do the heavy lifting. | *"AI handles reading and drafting; tested TypeScript computes every single rupee."* |
| **7** | *Built for everyday shop owners in India* | 15s | True Agentic AI (plans, remembers, retries) + low-literacy JanAI Café + data ownership. | *"If the GST portal crashes after you enter your PIN, Lekha holds your approval, retries automatically, and confirms when filed."* |
| **8** | *Technical architecture: end-to-end data flow* | 20s | 4 clean stages: Channels/Sarvam → Pre-filter + 7 Lyzr agents → Rule engine + Postgres/`pgvector` → PIN Gate + Outputs. | *"One swappable portal connector—everything simulated is explicitly labelled."* |
| **9** | *Tested accuracy and speed across 50+ real bills* | 20s | Hard benchmark numbers—not vibes. | *"100% field accuracy, 3.8s median read time, 8/8 faded bills caught with 0 wrong guesses, and 6/6 out-of-scope traps refused."* |
| **10** | *Target market: 1.67 crore GST businesses* | 15s | Grounded 2026 Udyam/GSTN data + ₹70 Cr ARR at 1% penetration. | *"10 crore+ MSMEs on Udyam, 1.67 crore active GST taxpayers. Just 1% at ₹4,200/year is ₹70 crore ARR."* |
| **11** | *How Lekha compares with manual CAs and billing apps* | 15s | We don't replace CAs, and we don't make owners type like Vyapar/Tally. | *"Vyapar makes you type. Month-end CAs catch mistakes too late. Lekha sits before both and makes both stronger."* |
| **12** | *Pricing: free to start, and Pro pays for itself* | 10s | ₹0 Free tier vs ₹4,200/yr Pro vs ₹18,000–36,000/yr accountant. | *"Saves ₹13,800+ a year, and 5 years of Pro costs the same as one ₹20,000 FSSAI fine."* |
| **13** | *Business model: pricing, channels & unit economics* | 15s | SaaS + JanAI Café + Trade Unions + ~85% margin + CA/supplier viral loop. | *"₹350 revenue vs ₹40–60 cost = ~85% margin. Every CA pack and supplier reminder is free distribution."* |
| **14** | *Can we build it? Risks, and what is real today* | 15s | Mature engineering risk-mitigation + honest working vs. simulated split. | *"Everything you test today on Telegram and web is real; only the government portal endpoints are simulated until GSP onboarding."* |
| **15** | *What is next, and how to try Lekha today* | 10s | 30/60/90-day plan + live QR code call-to-action. | *"30 days: Meta WhatsApp launch. 60 days: 10-shop pilot. 90 days: licensed GSP integration. Scan the QR and try it live right now."* |

---

## 5. High-Impact Demo Moves (If You Have 60 Seconds Live on Stage)

If you have a live screen or projector, do **exactly these 3 clicks** (nothing more, so you never run out of time):

1. **Show `/live` or `/try`:** Snap or drop any sample bill (or ask a judge to scan the QR on Slide 15) → show it read in ~4 seconds with yellow highlighter fields.
2. **Open `/demo?as=owner` (Vijaya Precision Works):** Point at **Tax credit** (`₹54,000` at risk from Hosur Castings + `₹3,825` s.17(5) blocked Diwali lunch), **Trucks** (`₹1,80,000` s.129 exposure in 8-hr window + 1-tap driver link), and **Return** (1-click **Compliance Pack ZIP** + PIN `2468`).
3. **Mention the Failure Recovery Demo (`/mock-portal`):** *"If the GST portal fails right after the owner enters PIN `2468`, Lekha keeps the approval, retries via QStash, and confirms when done."* (Mentioning this shows production-grade distributed-systems thinking that wins engineering judges immediately.)
