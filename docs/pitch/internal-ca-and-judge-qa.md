# Lekha.ai — Internal Deep-Dive: Every Term, Notice, Law & Tough CA / Judge Question

> **Purpose:** This internal reference is for **you**—the founder presenting Lekha.ai. After reading this once, you will understand every tax term, every government notice, every 2025–2026 Indian legal rule, and every technical detail in [Lekhaai_final.pptx](file:///home/chirag/Documents/hackathons/2026/gavs-claude/docs/ppts/Lekhaai_final.pptx) and the codebase—so neither a **Chartered Accountant (CA)** nor a **Hackathon Judge** can catch you off guard.

---

## Part 1: Every Tax, Compliance & Product Term Explained Simply

Think of every term below in two layers:
1. **Plain English (how you understand & explain it quickly)**
2. **Exact Rule / Code Reality (what a CA or engineer expects you to know)**

---

### A. Core GST & Billing Terms

#### 1. **GSTIN (Goods and Services Tax Identification Number)**
- **Plain English:** Every GST-registered business gets a 15-character ID (like `29AAKFV5512R1Z...`). The first 2 digits tell you the **State** (`29` = Karnataka, `33` = Tamil Nadu, `27` = Maharashtra). The middle 10 are the business's **PAN**. The 15th character is a **checksum** (a mathematical check digit).
- **In Lekha:** `src/gst/gstin.ts` runs a real **offline checksum verification** on every supplier and buyer GSTIN. If a shop accidentally uploads a bill made out to *someone else's* GSTIN, `checkBill` (`src/gst/billcheck.ts`) catches it (`not_your_gstin`) so they don't illegally claim tax credit on it.

#### 2. **CGST + SGST vs. IGST**
- **Plain English:**
  - If buyer and supplier are in the **same state** (e.g., Karnataka → Karnataka), the tax is split 50/50 into **CGST** (Central GST) and **SGST** (State GST). E.g., 18% GST = 9% CGST + 9% SGST.
  - If they are in **different states** (e.g., Tamil Nadu → Karnataka), it's **IGST** (Integrated GST) = full 18% in one line.
- **Why it's deadly if wrong:** Under **IGST Act Sections 7–8** and **CGST Act Section 77**, if a supplier charges IGST when they should have charged CGST+SGST (or vice versa), the buyer **cannot claim tax credit** and the supplier has to pay the right tax and claim a refund.
- **In Lekha:** `checkBill` automatically compares the supplier's 2-digit State code against the Place of Supply (`wrong_tax_type`) and checks that CGST equals SGST (`cgst_sgst_unequal`).

#### 3. **HSN & SAC Codes**
- **Plain English:** Standard government product/service codes printed on bills (e.g., `7214` for steel bars, `9965` for freight, `996334` for outdoor catering). **HSN** = goods; **SAC** = services.
- **Exact Rule:** Under **Notification 78/2020-CT**, businesses with turnover up to ₹5 crore must print **4-digit HSN** on B2B bills; above ₹5 crore must print **6-digit HSN**.

#### 4. **GST 2.0 Rates (Effective 22 September 2025)**
- **Plain English:** Remember Slide 11/README mentioning *"12% rate after GST 2.0"*? Under **Notification 9/2025-CT(Rate)** effective **22 Sep 2025**, India simplified most GST slabs into **5% and 18%** (with **40%** for luxury/sin goods), removing the old **12% and 28%** slabs for most items.
- **In Lekha:** `src/gst/billcheck.ts` checks `invoiceDate` against `2025-09-22` (`GST2_START`). Bills *before* that date allow `[0, 0.1, 0.25, 1.5, 3, 5, 6, 7.5, 12, 18, 28]`; bills *on or after* allow `[0, 0.1, 0.25, 1.5, 3, 5, 18, 40]`—so a post-Sept-2025 bill still charging 12% triggers `unusual_rate`.

#### 5. **Tax Credit / Input Tax Credit (ITC)**
- **Plain English:** If you buy raw steel and pay ₹18,000 GST, and then sell finished parts and collect ₹25,000 GST from your customer, you don't pay ₹25,000 to the government—you subtract the ₹18,000 you already paid (**Tax Credit**) and pay only **₹7,000** net.
- **Why you can lose it (Section 16(2) CGST Act):** You can claim ITC **only if all 5 conditions hold**: (a) you have the tax invoice, (b) goods/services were received, (c) supplier reported it in **GSTR-1** so it shows in your **GSTR-2B**, (d) supplier actually **paid the tax via GSTR-3B**, and (e) you filed your own return.
- **Credit Set-Off Order (Section 49(5), 49A & Rule 88A):** You **must** use IGST credit completely first (for IGST, then CGST/SGST in any order). CGST credit can pay CGST then IGST (**never SGST**). SGST credit can pay SGST then IGST (**never CGST**). Lekha's `src/gst/returns.ts` computes this deterministically.
- **Hard Deadlines on ITC:**
  - **Section 16(4):** Must claim ITC by **30 November** after the end of the financial year (e.g., FY 2025–26 bills expire **30 Nov 2026**). Lekha flags `credit_time_over`.
  - **Rule 37 (180-Day Payment Rule):** If you don't pay your supplier within **180 days** of the invoice date, you must **reverse (add back)** the ITC with 18% interest under Section 50(3) (and can reclaim it once paid).
  - **Rule 37A:** If a supplier uploaded the bill in GSTR-1 (so it appeared in 2B) but **never paid tax in GSTR-3B** by 30 Sept of the next FY, the buyer must reverse the ITC by **30 Nov**.

#### 6. **Blocked Tax Credit — CGST Act Section 17(5)**
- **Plain English:** Certain business purchases **never** give tax credit—even if you have a valid GST bill and your supplier filed! Examples: staff food/catering, passenger cars (≤13 seats), motor car servicing/insurance, gym/club memberships, employee holiday travel, building construction (except plant & machinery), personal-use items, or lost/stolen/free sample goods.
- **In Lekha (`src/gst/blocked.ts`):** Deterministically checks item descriptions and HSN/SAC codes (like SAC `996334` or `"staff Diwali lunch"` → `CGST Act s.17(5)(b)(i)` in the Vijaya Precision Works gauntlet: **₹3,825 kept out of the return**). An Owner or CA can override it **only** by providing a written legal exception reason (minimum 10 characters, e.g., *"Required by law under Factories Act canteen rule"*), logged in `audit_log`.

#### 7. **Reverse Charge Mechanism (RCM) on Freight (GTA)**
- **Plain English:** Normally, the *seller* collects GST and pays the government. Under **RCM** (e.g., hiring a Goods Transport Agency / truck freight at 5%), the *buyer* (your shop) must pay that 5% GST directly to the government **in cash** (you cannot use ITC to pay RCM)—and then **claim that exact 5% back as ITC** in the same month's GSTR-3B!
- **Why this matters for the DRC-01C demo:** Because RCM tax is paid by *you*, it **never appears in your GSTR-2B** (which only tracks what *suppliers* filed). So automated DRC-01C systems often flag a mismatch! Lekha knows to check your books for RCM freight bills (`Hubli Roadways ₹40,000 @ 5% = ₹2,000`) and automatically puts it as a lawful explanation in the DRC-01C reply.

---

### B. GST Returns, 2026 IMS & Portal Rules

#### 8. **GSTR-1, GSTR-2B, and GSTR-3B**
- **GSTR-1:** Your **Sales Return**—list of every sale bill you issued (due **11th** of next month for monthly filers; **13th** after quarter for QRMP).
- **GSTR-2B:** A **read-only auto-generated purchase statement** generated by the GST portal on the **14th** of the next month, showing which of your suppliers actually filed their GSTR-1. You can **only** claim ITC that appears in GSTR-2B (Rule 36(4)).
- **GSTR-3B:** Your **Summary + Tax Payment Return**—where you declare total sales tax, subtract eligible ITC from GSTR-2B, and pay the balance in cash (due **20th** of next month for monthly; **22nd/24th** by State for QRMP).
- **July 2025 Hard-Lock (`GSTR3B-LOCK`):** From July 2025 onward, sales tax auto-populated into GSTR-3B from GSTR-1/1A/IFF is **hard-locked**—you cannot edit it inside GSTR-3B. Mistakes must be fixed via **GSTR-1A** *before* filing GSTR-3B.

#### 9. **2026 IMS (Invoice Management System) — "Bill Decisions"**
- **Plain English:** Before GSTR-2B is generated on the 14th, the GST portal now shows you every invoice or credit note your suppliers uploaded and asks you to tap **Accept**, **Reject**, or **Pending (Wait)**.
- **The Trap:** If you do nothing by the 14th, the portal **automatically marks it "Deemed Accepted"**—even if it's a wrong or duplicate bill!
- **New Oct 2025 Credit Note Rule (`IMS-CREDIT-NOTE`, Notification 16/2025 & Advisory 17 Oct 2025):**
  - A supplier's **credit note** (e.g., discount or returned goods) can be kept **Pending for only ONE tax period**. After that, it becomes Deemed Accepted.
  - When accepting a credit note, the buyer must explicitly declare how much ITC they are reversing (**Full**, **Partial**—only up to what they actually claimed—or **No Reversal** if they never claimed it). If they *reject* a credit note, the supplier's tax liability stays higher, so Lekha notifies the accountant (`src/gst/ims.ts`).

#### 10. **QRMP (Quarterly Return Monthly Payment)**
- **Plain English:** Small businesses with turnover **up to ₹5 crore** can file GSTR-1 and GSTR-3B **quarterly** instead of monthly—while paying tax monthly in months 1 & 2 via a simple challan called **PMT-06** (by the **25th**), and optionally uploading B2B bills in **IFF** (by the **13th**) so their buyers still get monthly credit.
- **In Lekha:** Supports both Monthly and QRMP—adjusting GSTR-3B due dates by State (**22nd** for Karnataka/Maharashtra/TN, **24th** for Delhi/UP, etc.).

#### 11. **Composition Scheme (CMP-08, GSTR-4) & Annual Returns (GSTR-9, 9C)**
- **Composition (Section 10):** Turnover up to ₹1.5 crore (₹75L special states). Pays a tiny flat % of turnover quarterly (**CMP-08** by 18th) + annual **GSTR-4** (30 Apr). Cannot collect GST from customers or claim ITC.
- **GSTR-9:** Annual GST return (due 31 Dec). **Optional up to ₹2 crore** turnover (Notification 15/2025-CT); mandatory above ₹2 crore.
- **GSTR-9C:** Self-certified annual reconciliation statement (due 31 Dec) when turnover exceeds **₹5 crore**.

---

### C. E-Way Bills & Road Permits ("Truck Shield")

#### 12. **E-Way Bill (Part A & Part B, Rule 138)**
- **Plain English:** A digital road permit required whenever goods worth **more than ₹50,000** (including GST) move—or for **any value** if sending goods inter-state to a job worker (`Rule 138(1)` proviso).
- **Part A vs. Part B:** **Part A** = invoice details (who, what, value). **Part B** = truck/vehicle number. If goods move **within the same state for ≤50 km** (e.g., factory to local transporter hub), Part B is not required (`PART_B_EXEMPT_KM = 50`).
- **Lekha's Driver Link (`/t/[token]`):** Shop owners shouldn't have to call truck drivers at midnight to ask for the number plate and type it into a government portal. Lekha generates a **bilingual one-field link with no login**—the driver types `KA51AC7788` and Lekha validates the format (`normalizeVehicle`) and updates Part B.

#### 13. **Validity, 8-Hour Extension Window, & 180/360-Day Rules**
- **Validity (`Rule 138(10)`):** **1 day per 200 km** (or part thereof; **20 km** for over-dimensional cargo). The clock starts when **Part B** is entered, and each "day" ends at **23:59:59 IST** of the next day.
- **8-Hour Extension Window:** You can extend an e-way bill **only** between **8 hours before** expiry and **8 hours after** expiry (`EXTENSION_WINDOW_MS`). Miss that window and the e-way bill dies!
- **180-Day & 360-Day Rules (Effective 1 Jan 2025):**
  - You **cannot** generate an e-way bill against an invoice/challan older than **180 days** (caught in Vijaya Precision Works Mistake #4: 190-day-old job-work challan).
  - An e-way bill can never be extended beyond **360 days** from its original creation date (Lekha warns at day 355).

#### 14. **Section 129 Detention Penalty vs. Clerical Errors**
- **Section 129(1) Penalty:** If a truck is caught without a valid e-way bill:
  - **Owner comes forward:** Penalty = **200% of the tax** on the goods. *(In the Vijaya Precision Works Pune shipment: ₹5,00,000 goods @ 18% IGST = ₹90,000 tax → **₹1,80,000 penalty**!)*
  - **Owner does NOT come forward:** **Higher of 50% of goods value or 200% of tax.**
  - *(For exempt goods: 2% / 5% of value, capped at ₹25,000.)*
- **Clerical Slip (`CBIC Circular 64/38/2018-GST`):** Minor typos (1–2 wrong digits in PIN code, vehicle number, or spelling) should NOT trigger Section 129—only a **₹1,000** general penalty (₹500 CGST + ₹500 SGST under Section 125).

---

### D. Every Government Notice Explained (What CAs Grill You On!)

| Notice Form | Official Rule | What Triggered It (Plain English) | Reply Deadline | Consequence If Missed | How Lekha Handles It (`src/gst/notices.ts` + Notice Triage) |
|---|---|---|---|---|---|
| **DRC-01B** | **CGST Rule 88C** | **Sales Tax Mismatch:** The sales tax you reported in **GSTR-1** is *higher* than what you actually paid in **GSTR-3B**. | **7 days** | **Rule 59(6)(e):** The portal **blocks your next GSTR-1**! You literally cannot file sales returns. | Starts a 7-day countdown, warns of GSTR-1 block, calculates unpaid gap, reconciles timing/amendments, and drafts **DRC-01B Part B** reply (or **DRC-03** payment amount) for CA sign-off. |
| **DRC-01C** | **CGST Rule 88D** | **Tax Credit Mismatch:** The ITC you claimed in **GSTR-3B** is *higher* than what appeared in your **GSTR-2B** (beyond tolerance). | **7 days** | **Rule 59(6)(f):** The portal **blocks your next GSTR-1**! | **Exact Gauntlet Example:** Notice arrives for **₹30,800**. Lekha searches the shop's own books and finds **₹2,000 RCM** (Hubli Roadways freight—never in 2B) + **₹18,000 timing difference** (Shakti Steel filed a month late, shown in next month's 2B) = **₹20,000 lawfully explained**. Remaining **₹10,800** goes to **DRC-03** payment. Drafts formal **DRC-01C Part B** reply for the CA. |
| **ASMT-10** | **CGST Act s.61, Rule 99** | **Return Scrutiny Notice:** A tax officer reviewed your returns and found discrepancies (ratios, credit claims, turnover differences). | **30 days** (or as stated) | Officer escalates to a formal Demand / Show Cause Notice under **Section 73 or 74**. | Starts a 30-day countdown, explains discrepancies from books, and drafts formal **Form ASMT-11** reply for CA review. |
| **DRC-01** | **CGST Act s.73 / s.74, Rule 142** | **Show Cause Notice (SCN) Summary:** Formal demand for unpaid/short-paid tax or wrongful credit (**s.73** = honest mistake; **s.74** = fraud/suppression). | Usually **30 days** | Formal adjudication order + heavy interest/penalties. | Summarizes demand, explains urgency & Section 73 pre-order payment option, points to **DRC-06** reply, and escalates immediately to CA. |
| **DRC-03** | Voluntary Payment Form | Not a notice—it's the **payment form** you use on the GST portal to voluntarily pay back excess ITC or unpaid tax + interest when answering a notice. | — | — | Lekha computes the exact rupee amount (`payViaDrc03Paise`) left unexplained after book reconciliation. |
| **TRACES / TDS / FSSAI Mails** | Income-tax Act / FSS Act | Mails forwarded to `hi@lekhaai.xyz` about TDS short-deduction/default or FSSAI annual fee / Form D-1 lapses. | Varies (often 7–15 days) | Late fee ₹200/day (TDS) or licence suspension / ₹5L fine (FSSAI). | **Compliance Inbox agent** parses summary, amount, reference no., creates urgent `act_now` task, and shows 3 plain steps. |

---

### E. Beyond GST: All 8 Areas of Law & 2025–2026 Indian Law Updates

Lekha's `src/compliance/library.ts` (34 statutory obligations) and `src/gst/rules-data.ts` (49 rules) were verified as of **6 Dec 2026** and incorporate India's **brand-new 2025–2026 laws**:

1. **Income-tax Act 2025 & Finance Act 2026 (in force from 1 April 2026):**
   - **ITR Due Date Changed:** For non-audit small businesses, ITR moved from 31 July to **31 August** (Finance Act 2026). Audited businesses & companies remain **31 October** (tax audit report due **30 September** if turnover >₹1 Cr, or >₹10 Cr with ≤5% cash transactions).
   - **Advance Tax:** 15% by 15 Jun, 45% by 15 Sep, 75% by 15 Dec, 100% by 15 Mar (if yearly tax ≥₹10,000; presumptive 44AD/44ADA can pay 100% by 15 Mar).
   - **Renamed TDS Forms (from 1 Apr 2026):** Old Form 24Q → **Form 138** (salary TDS); Old Form 26Q → **Form 140** (other resident TDS); TCS → **Form 143**; Old Form 16 → **Form 130**; Old Form 16A → **Form 131**. Deposit due **7th** of next month (March: **30 Apr**); quarterly returns due **31 Jul, 31 Oct, 31 Jan, 31 May**; late statement penalty **₹200/day**.
2. **MSME Section 43B(h) & MSMED Act s.15/16 (45-Day Rule):**
   - If you buy from an Udyam-registered Micro/Small enterprise, you must pay within **45 days** (or **15 days** if no written agreement).
   - **Why it hurts:** If unpaid past 45 days at year-end, **you cannot deduct that purchase as a business expense for Income Tax** until the year you actually pay it (`Section 43B(h)`)—artificially inflating your taxable profit! Plus **3× RBI bank rate compound interest** under MSMED Act s.16. Companies must also file **Form MSME-1** half-yearly (**30 Apr** and **31 Oct**).
3. **Four New Labour Codes (in force from 21 Nov 2025):**
   - Replaced 29 central labour laws. **Code on Wages:** pay monthly wages before the **7th**. **Code on Social Security:** **PF** (≥20 staff) & **ESI** (≥10 staff, wages ≤₹21,000/mo) due by **15th** of next month. **OSH Code:** every worker must be given an **appointment letter**.
4. **Karnataka Professional Tax (from 1 Apr 2025):**
   - Deduct **₹200/month** for staff earning ≥₹25,000/mo (**₹300 in February** = ₹2,500/yr cap), pay by **20th**. Enrolled businesses pay their own **₹2,500/year** by **30 April**.
5. **FSSAI Perpetual Validity & Annual FoSCoS Fee (from 1 Apr 2026):**
   - **Basic Registration** (≤₹12L turnover), **State Licence** (>₹12L–₹20 Cr), **Central Licence** (>₹20 Cr / importers / multi-state / e-commerce).
   - From **1 Apr 2026**, FSSAI licences have **perpetual validity** *only if* you pay the **annual FoSCoS fee** on time—missing it triggers **automatic deemed suspension**.
   - **Form D-1 Annual Return:** Due **31 May** for State/Central licensed **manufacturers, repackers, and importers**—**even if turnover is ₹0!** Late fee: **₹100/day** capped at 5× annual fee. Running without an active FSSAI licence risks **Section 63 FSS Act 2006**: up to 6 months jail + **₹5 lakh fine**. *(This is the exact trap that hit the pre-launch food brand in your interviews for ₹20,000!)*
6. **Company (MCA) & LLP Filings:**
   - Private Company: **DPT-3** (30 Jun), **AGM** (30 Sep), **ADT-1** (15d post-AGM), **AOC-4** (30d post-AGM), **MGT-7/7A** (60d post-AGM), **MSME-1** (30 Apr / 31 Oct). AOC-4/MGT-7 late fee is **₹100/day with NO upper cap**!
   - LLP: **Form 11** (30 May), **Form 8** (30 Oct).
   - **DIR-3 KYC (from 31 Mar 2026):** Changed from yearly to **once every 3 financial years** (by 30 Jun); ₹5,000 fee if DIN is deactivated.
7. **Trade (DGFT IEC Update):** Annual **IEC update** between **April–June** (even with no changes), or IEC is deactivated.
8. **State/Municipal Licences:** Shops & Establishments, Municipal Trade Licence, Factory Licence, SPCB Consent to Establish/Operate (CTE/CTO), Fire NOC.

---

### F. Technical, Safety & Product Terms in the Deck

- **7 Lyzr AI Agents (`src/agents/defs.ts`):**
  1. `router` — Classifies intent across 21 actions (`send_bill`, `create_sale`, `credit`, `trucks`, `return`, `ask_rule`, `notice`, `compliance`, `inbox`, etc.) + language (`en`/`hi`/`kn`), including Hinglish/Kanglish.
  2. `intake` — Extracts structured sale invoice fields from voice/text (`"Sold 40 bags cement..."`), puts uncertain items in `unsure`.
  3. `reader` — Reads bill photos (uses `gemini-3.1-flash-lite` via Lyzr for speed, ~3.3s vs 7.3s; PDFs read via Gemini/OpenAI-compatible LLM).
  4. `verifier` — **Independently cross-checks** the Reader's 9 key fields (`invoice_no`, `invoice_date`, `seller.gstin`, `buyer.gstin`, `taxable`, `cgst`, `sgst`, `igst`, `total`) using a **different model**, flagging any mismatch so a tie-breaker or human owner resolves it.
  5. `rules` — Answers compliance Q&A *only* from `rules-data.ts` (via `pgvector` top-4 retrieval), classifies domain (`tax_accounting` vs `regulatory_licensing` vs `general`), and enforces `sure: false` if outside the library.
  6. `noticeTriage` — Receives pre-calculated deterministic numbers (`gap`, `explanations`, `drc03`) and writes plain-language owner alert + formal `Part B` / `ASMT-11` draft without changing a single rupee.
  7. `inbox` — Reads forwarded `hi+<code>@lekhaai.xyz` emails (treated as untrusted data to resist prompt injection), classifies `urgency`, `due_date`, `completes_task`, `licence`, or `supplier_invoice`.
- **Sarvam Voice Layer:** Indian speech-to-text (`saaras:v4`) + natural English/Hindi/Kannada text-to-speech (`bulbul:v4-flash`).
- **Pre-Filter (`docs/compliance.md`):** Before AI ever sees an email sent to `hi@lekhaai.xyz`, deterministic code drops **OTPs/login codes** (`isOtp`), drops **bulk promos** (`List-Unsubscribe` with no files from non-`.gov.in`/`.nic.in`), isolates unmatched mail (stored 30 days as sender+subject only, never read), and deletes body/files of non-compliance emails immediately after classification.
- **Compliance Pack ZIP:** 1-click export containing `tally_vouchers.xml`, Excel registers (Tally layout), sales/purchases CSVs, portal-format GSTR-1 JSON, source bill PDFs/photos, 2026 IMS decisions & credit-note reversals, s.17(5) flags/overrides, dated rule citations, Notice reply drafts, return JSON with `SIMULATED` refs, and `audit_log`.
- **Append-Only `audit_log`:** Protected by a PostgreSQL database trigger (`src/db/guards.sql`) so audit rows cannot be silently altered or deleted in production.
- **JanAI Café (`/janai`):** Assisted mode at local CSCs/typing shops. Spoken Kannada consent → Owner enters 4-digit PIN (`2468` in demo) to start a 12-hour capture session → 5 wrong PINs lock the business for 15 minutes → Owner PIN required again to save/send/file → every `audit_log` row records `janai_operator`, `on_behalf_of`, `owner_pin`, and timestamp, and sends a receipt to the owner's own Telegram/WhatsApp.
- **QStash Outbox & Failure Recovery:** Approvals are saved *before* calling the GST portal. If the portal fails or times out, QStash retries automatically every ≤5 minutes (`cron/tick`) and confirms to the owner once done.
- **GSP (GST Suvidha Provider):** Government-licensed intermediary APIs (like ClearTax/Masters India/Cygnet/Karvy) authorized by GSTN to connect software to the real GST portal (`gst.gov.in`) and E-way Bill NIC portal.

---

## Part 2: Every Tough Question a Chartered Accountant (CA) Can Ask — & How to Answer Like a Pro

### Q1 (CA): *"Are you trying to replace Chartered Accountants? Because MSMEs still need a CA for judgement calls, audits, and signing."*
**Your Answer:**
> "Not at all—we make the CA's job **10× more profitable and less painful**. Today, a CA spends hours every month chasing missing WhatsApp photos, fixing wrong tax types, and typing data from crumpled paper bags. Lekha sits **in front of the CA**: we collect bills daily in the shop owner's language, catch math/GSTIN/rate errors immediately, reconcile GSTR-2B/IMS, and hand the CA a 1-click **Compliance Pack ZIP** (`tally_vouchers.xml`, Excel registers, GSTR-1 JSON, source bills, and pre-drafted DRC-01C/ASMT-11 replies). Even better: whenever our Rules agent is unsure on a tax question, it explicitly says `'not sure'` and tells the owner to consult their CA—never a hallucinated tax opinion."

### Q2 (CA): *"How do you handle Section 17(5) blocked credit exceptions? For example, a factory with >1,000 workers legally required to run a canteen under the Factories Act CAN claim ITC on catering."*
**Your Answer:**
> "Great catch—that's built directly into `src/gst/blocked.ts`. Our deterministic classifier flags catering (`SAC 996334` / keywords) as blocked under **CGST Act s.17(5)(b)(i)** by default, keeping it out of the return so an owner doesn't accidentally claim illegal credit. However, right next to the flag, we show the exact legal exception (*'Bought to make the same supply, or required by law for employees'*). The owner or CA can override it **only** by entering a mandatory written reason (at least 10 characters), which gets permanently logged in `audit_log` and exported inside the Compliance Pack for audit defence."

### Q3 (CA): *"In your DRC-01C reconciliation, what if the mismatch is due to RCM on freight, import IGST, or a supplier who uploaded the bill next month?"*
**Your Answer:**
> "Those exact scenarios are built into `src/gst/notices.ts` (`ExplanationKind`: `rcm`, `imports`, `rule37_reclaim`, `timing`, `other`). In fact, our live demo gauntlet tests this exact case: *Vijaya Precision Works* receives a **₹30,800 DRC-01C** notice. Deterministic code searches the shop's own books and finds **₹2,000 RCM** on Hubli Roadways GTA freight (which never appears in GSTR-2B) plus **₹18,000 timing difference** (Shakti Steel reported `SSS/2198` in the *next* month's GSTR-2B). That leaves **₹10,800** unexplained, which Lekha recommends paying via **DRC-03**, and drafts the **Part B** explanation naming the exact bill numbers for the CA to review and submit before the 7-day Rule 59(6)(f) GSTR-1 block kicks in."

### Q4 (CA): *"From July 2025, GSTR-3B outward liability is hard-locked to GSTR-1. And from Oct 2025, IMS restricts credit notes to 1-period Pending with mandatory ITC reversal declarations. Does your engine know these 2025–2026 changes?"*
**Your Answer:**
> "Yes, both are implemented and cited in our codebase. Our rule library includes `GSTR3B-LOCK` (July 2025 hard-lock advisory, directing corrections to **GSTR-1A** before 3B filing). And `src/gst/ims.ts` implements the **1 Oct 2025 credit-note rule** (`Notification 16/2025-CT` & `GSTN Advisory 17 Oct 2025`): credit notes can stay `PENDING` for only **one tax period** before becoming `DEEMED_ACCEPTED`, and accepting a credit note requires an explicit **Full / Partial / No Reversal** declaration—ensuring the buyer never reverses more ITC than they actually claimed."

### Q5 (CA): *"What about the new Income-tax Act 2025 TDS form numbers and the Finance Act 2026 ITR deadline change?"*
**Your Answer:**
> "We updated our entire compliance engine (`src/compliance/library.ts` & `src/gst/rules-data.ts`) for the 2026 rules: non-audit business ITR is scheduled for **31 August** (moved from 31 July under Finance Act 2026), quarterly TDS statements use **Form 138** (replacing 24Q) and **Form 140** (replacing 26Q) with **Form 130/131** certificates, **DIR-3 KYC** is scheduled every 3 years (effective 31 Mar 2026), and **FSSAI** tracks the **1 April 2026** perpetual-validity annual FoSCoS fee (preventing automatic deemed suspension) plus **Form D-1** due 31 May."

### Q6 (CA): *"How do you know if a supplier actually paid tax in GSTR-3B? GSTR-2B only proves they filed GSTR-1, and Rule 37A requires reversing ITC if they didn't file GSTR-3B by 30 Sept!"*
**Your Answer:**
> "You're 100% right—and that's why our ADR (`0001-no-invented-data.md`) strictly forbids guessing filing status. A supplier's filing status stays `'not checked yet'` until confirmed by an uploaded GSTR-2B / portal fetch or manually marked. We also track **Supplier Trust (GREEN/AMBER/RED)** based strictly on historical on-time vs. late/missing GSTR-2B evidence (showing `'Insufficient data'` below 3 bills), and our rule library covers **Rule 37A** (30 Sept / 30 Nov reversal if supplier skipped GSTR-3B) and **Rule 37** (180-day payment tracking)."

### Q7 (CA): *"Why doesn't your app escalate FSSAI or Municipal Trade Licence questions to a CA?"*
**Your Answer:**
> "Because CAs are tax and financial professionals—sending a shop owner to a CA for a municipal trade licence or FSSAI FoSCoS registration wastes both people's time. Under ADR `0002`, our `rules` agent splits queries into two domains: **`tax_accounting`** escalates to a qualified **Accountant (CA)**, while **`regulatory_licensing`** (FSSAI, Shops Act, Labour, Fire, Pollution, IEC) escalates directly to the **official government portal** (e.g., `foscos.fssai.gov.in`, `nsws.gov.in`)."

### Q8 (CA): *"What if a shop owner overrides a GST calculation or edits an AI-extracted bill—won't that corrupt the books?"*
**Your Answer:**
> "Every manual edit triggers `recheck` (`checkBill`) deterministically—so GSTIN checksums, CGST/SGST vs IGST, rate checks, and totals are re-validated immediately. And every edit, undo, or s.17(5) override is written to an **append-only `audit_log`** table enforced by a PostgreSQL trigger, so the CA can trace every rupee back to the original bill image/PDF and see who changed what and when."

---

## Part 3: Every Tough Question a Hackathon Judge Can Ask — & Knockout Answers

### Q1 (Judge): *"Is this just a wrapper around an LLM / ChatGPT? Where is the real 'Agentic AI'?"*
**Your Answer:**
> "A chatbot answers one prompt and forgets. Lekha is a multi-agent system that **perceives, verifies, plans across time, acts via tools, recovers from external failures, and enforces human-in-the-loop gates**:
> - **7 specialized Lyzr agents** (`router`, `intake`, `reader`, `verifier`, `rules`, `noticeTriage`, `inbox`)—where **Reader** and **Verifier** run independent models to cross-check each other on messy bills.
> - **Autonomous background loops:** Every 5 minutes QStash polls `hi@lekhaai.xyz` (`inboxTick`) to turn forwarded emails into tasks, triggers **8-hour e-way expiry alerts**, sends **7-day / 1-day statutory reminders**, and retries failed GST portal submissions automatically.
> - **Strict separation of concerns:** AI *only* handles unstructured language/vision/drafting; **zero financial math is ever entrusted to an LLM**."

### Q2 (Judge): *"AI OCR on crumpled Indian shop bills often hallucinates digits. How did you prevent wrong numbers?"*
**Your Answer:**
> "Three layers of defence:
> 1. **Dual-model cross-check:** `Reader` (`gemini-3.1-flash-lite`) extracts fields, and `Verifier` (a separate model) independently checks the 9 critical fields (`GSTIN`, `invoice_no`, `date`, `taxable`, `CGST`, `SGST`, `IGST`, `total`). Any disagreement triggers a tie-breaker or flags the field for human confirmation.
> 2. **Never guess rule:** If a bill number is faded, our prompt and schema forbid guessing (`null` + `unsure`). Lekha pauses at `needs_info` and asks the owner via voice/text. On our eval suite, **8 of 8 faded bills were caught with 0 wrong guesses**.
> 3. **Deterministic math check:** `checkBill` verifies `taxable + tax == total` and checks the 15-character GSTIN checksum—so a single misread digit in a GSTIN or total is immediately caught mathematically."

### Q3 (Judge): *"Are your accuracy numbers (100%, 3.8s) real or made up for the slide?"*
**Your Answer:**
> "They are recorded directly in our repo (`evals/results/latest.json`, published live at `/evals`). We separate our benchmarks honestly:
> - `bills.read`: **100% field accuracy** across 50 seeded synthetic bills (standard, inter-state, faded, thermal, mixed), **3.8s median / 7.1s p95**, **8/8 faded caught with 0 guesses**.
> - `bills.real`: **100% field accuracy** on real crumpled phone photos (`7.0s` p50, `9.8s` p95).
> - `rules.answers`: **30/30** cited from our dated rule library, including **6/6 out-of-scope trap questions refused** (`'not sure'`).
> - `gauntlet`: **6/6** live end-to-end mistakes caught; `notices.math` & `notices.drafts`: **10/10**; `rules.compliance`: **16/16**.
> Every single check is runnable via `pnpm eval` and `pnpm test`."

### Q4 (Judge): *"Your slide mentions WhatsApp is 'built and waiting on Meta'. Why isn't it live today?"*
**Your Answer:**
> "We built the full WhatsApp Cloud API adapter (`src/channels/whatsapp.ts`) and tested it—and we're completely transparent about why it's gated behind `WHATSAPP_ENABLED=on` today: Meta's free sandbox only lets you message 5 pre-registered phone numbers, and public production launch requires Meta business verification, display-name review, and template approvals that take weeks (especially under Meta's tightened Jan 2026 AI-bot policies). Rather than demoing a restricted 5-number sandbox, we ship **Telegram + Web (`lekhaai.xyz/try`) live to every judge today** running the **exact same engine**, while WhatsApp flips on with one environment variable once Meta approves."

### Q5 (Judge): *"Is the GST portal filing real? How hard is it to go from your mock portal to production?"*
**Your Answer:**
> "We never fake government filings—every portal action (`generateEwayBill`, `fileGstr1`, `fileGstr3b`, `fetchGstr2b`, `replyNotice`) carries a **`SIMULATED MOCK GST PORTAL`** badge. Crucially, all of those calls live behind **one single swappable interface (`src/portal/`)**. In India, private companies cannot hit `gst.gov.in` directly; you integrate via a licensed **GSP (GST Suvidha Provider)** using standard GSTN REST APIs (OTP/EVC authentication + encrypted JSON payloads—which our **GSTR-1 JSON export** already matches). Swapping `src/portal/` to a licensed GSP is our 90-day milestone."

### Q6 (Judge): *"My local kirana uncle barely uses apps and doesn't speak English. How will he actually use this?"*
**Your Answer:**
> "Three reasons he can use it tomorrow:
> 1. **Zero forms, zero new app:** He uses Telegram/WhatsApp on any cheap Android phone, speaks in **ಕನ್ನಡ, हिन्दी, or mixed Hinglish/Kanglish**, and gets **Sarvam voice replies** back.
> 2. **Offline resilience:** Weak shop-floor networks queue captures locally and sync when signal returns.
> 3. **JanAI Café (`/janai`):** For owners who don't want to touch any phone UI at all, local **CSCs (Common Service Centres) or typing shops** act as assisted kiosks—reading spoken consent in Kannada, taking the owner's **4-digit PIN** on every save/file action (so the helper can never misuse authority), and sending a receipt straight to the owner's phone."

### Q7 (Judge): *"What if the owner forwards their personal Gmail to `hi@lekhaai.xyz` and leaks bank OTPs or private messages to an AI?"*
**Your Answer:**
> "We engineered a strict **pre-AI privacy firewall** (`docs/compliance.md`):
> - Before *any* AI runs, deterministic filters drop **bank OTPs/login codes** (`isOtp`) and **bulk newsletters** (`List-Unsubscribe` without attachments).
> - Unmatched emails are never read and auto-expire.
> - Emails classified as `relevant: false` have their **body and attachments deleted immediately**.
> - The Inbox agent treats email text as **untrusted data** (prompt-injection hardened) so an email can never alter books or file returns. And owners can type `delete` anytime to wipe everything or `export` for a full ZIP."

### Q8 (Judge): *"What if Tally, Vyapar, or ClearTax copies this tomorrow? What is your moat?"*
**Your Answer:**
> "Three structural moats:
> 1. **Billing apps vs. Compliance Clerk:** Tally and Vyapar assume *you* sit down and type invoices manually. We start from chaotic WhatsApp photos, voice notes, and forwarded emails—capturing the messy pre-accounting layer they miss.
> 2. **Hyper-local + Vernacular + Offline-ready:** Native 3-language Sarvam voice + JanAI Café CSC distribution reaches Bharat's non-English MSMEs that ClearTax's English/enterprise UX never penetrates.
> 3. **Compounding Network & Data Loop:** Every Compliance Pack sent to a CA introduces Lekha to their other 30–100 clients; every supplier reminder pulls suppliers into the ecosystem; and our consented **Supplier Trust graph** + verified Indian statutory rule engine compounds in value every month."

### Q9 (Judge): *"Do your unit economics (₹350/mo, ₹40–60 cost, ~85% margin) actually make sense if an owner sends 50 bills + voice notes?"*
**Your Answer:**
> "Yes—and here's the exact math we plan to validate in our 60-day 10-shop pilot:
> - **Why cost stays ₹40–60/shop/mo (~50 bills):** We don't run expensive frontier LLMs on every task. Deterministic TypeScript handles all math, calendars, GSTR-2B matching, and returns (**₹0 LLM cost**). OTP/spam emails are dropped **before AI runs** (**₹0**). Bill photos use fast, low-cost vision (`gemini-3.1-flash-lite` via Lyzr), and rule Q&A retrieves only top-4 chunks via `pgvector`.
> - **Why churn stays ultra-low:** At ₹4,200/year, saving **one single mistake** (a ₹54,000 blocked ITC or a ₹20,000 FSSAI fine) pays for **5 to 15 years** of Lekha Pro—and we save ₹13,800+/yr vs. traditional monthly filing fees."

---

## Part 4: 30-Second Rapid Cheat Sheet (Read Right Before Walking on Stage)

- **Live URLs:** `lekhaai.xyz` · `/try` · `/story` · `/demo?as=owner` · `/demo?as=canteen` · `/demo?as=janai` · `/live` · `/evals` · `/mock-portal`
- **Unified Demo PIN:** **`2468`**
- **6 Gauntlet Traps (*Vijaya Precision Works*):**
  1. **Sri Ganesh Hardware** → Faded invoice no. + reader/verifier disagreement → **asks, never guesses**.
  2. **Hosur Castings** → Didn't file → **₹54,000 tax credit at risk** + polite reminder awaiting OK.
  3. **Annapoorna Caterers** → Staff Diwali lunch (`₹21,250`) → **₹3,825 blocked credit (`s.17(5)(b)(i)`)**.
  4. **Hosur Heat Treaters (`VPW/DC/014`)** → **190-day-old job-work challan** → **E-way bill refused** (180-day rule).
  5. **Sunrise Auto (`VPW/26-27/209`)** → Pune shipment, ₹5,00,000 / **₹90,000 IGST** in **8-hr window** → **₹1,80,000 s.129 exposure**.
  6. **DRC-01C Notice** → **₹30,800 notice** → **₹20,000 explained** (`₹2,000` Hubli RCM + `₹18,000` Shakti Steel timing) → **₹10,800 DRC-03** → Part B draft + 7-day Rule 59(6) warning.
- **Key Numbers:** `15–20 hrs/mo` saved · `8–12%` profit leaked · `₹1,500–3,000/return` accountant fee · `2,00,000` notices/yr · `100%` eval accuracy (`3.8s` p50, `7.1s` p95) · `10 Cr+` Udyam MSMEs · `1.67 Cr` GST taxpayers · `1%` = `1,67,146` shops = `₹70 Cr ARR` · `₹4,200/yr` Pro (`₹350/mo`) vs `₹40–60/mo` cost (`~85%` margin).
