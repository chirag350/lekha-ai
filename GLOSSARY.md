# Lekha.ai

An AI compliance and tax clerk for small Indian businesses: the **Owner** sends **Bills** and tax mail, Lekha.ai tracks every statutory deadline and prepares paperwork across GST and beyond, and a person stays in **Manual Control** before anything matters goes out.

## People

**Owner**:
The person who runs a **Business** and talks to Lekha.ai across WhatsApp, Telegram, or the web.
_Avoid_: User, customer, merchant

**Business**:
A small Indian enterprise (sole proprietor, partnership, LLP, or company — with or without a GSTIN, filing monthly, quarterly, or annually) managed by an **Owner**.
_Avoid_: Account, client (except from the **Accountant**'s point of view)

**Accountant**:
An external qualified CA or tax advisor who helps a **Business** review **Notices**, **Compliance Packs** (Tally XML, Excel registers, GSTR-1 JSON, source bills, audit log), and complex **Tax & Accounting** questions. (The separate in-app accountant console was retired in favour of direct MSME self-service and 1-click CA exports.)
_Avoid_: Bookkeeper

**Operator**:
A trained local helper at a **JanAI Café** who assists an **Owner** with uploads and paperwork without ever holding the **Owner**'s approval power.

**Supplier**:
A business the **Owner** buys from. It never uses Lekha.ai; it only receives **Supplier Reminders** that the **Owner** forwards.
_Avoid_: Vendor, seller

**Transporter**:
The person moving goods for a **Sale Bill**. Has no account and uses only a one-time link to add a vehicle number.
_Avoid_: Driver, logistics partner

## Paperwork & GST

**Bill**:
A tax document the **Owner** sends in. It is either a **Purchase Bill** or a **Sale Bill**.
_Avoid_: Invoice, receipt

**Purchase Bill**:
A **Bill** for goods or services the **Business** bought. It is the source of **Tax Credit**.

**Sale Bill**:
A **Bill** for goods or services the **Business** sold. It may need an **E-way Bill**.

**Tax Credit**:
GST already paid on **Purchase Bills** that the **Business** can subtract from the GST it owes.
_Avoid_: ITC (in copy), input credit

**Bill Decision**:
The **Owner**'s accept, reject or wait choice on a **Supplier**'s **Purchase Bill**, as the GST portal now requires each month.
_Avoid_: IMS action

**Supplier Reminder**:
A polite message, written by Lekha.ai, asking a **Supplier** to file so the **Owner** does not lose **Tax Credit**.

**Supplier Trust**:
A GREEN, AMBER, or RED record of how reliably a **Supplier** files, built solely from uploaded GSTR-2B evidence or labelled demo data.

**E-way Bill**:
The digital permit that must travel with goods on a **Sale Bill** above the legal value limit.

**Return**:
The monthly or quarterly (QRMP) GST filing for a **Business**, drafted as GSTR-1 and GSTR-3B with a step-by-step `gst.gov.in` filing guide and 1-click **Compliance Pack** ZIP export. Every number in it points back to its **Bills**.
_Avoid_: Filing (as a noun), report

**Compliance Pack**:
The 1-click ZIP downloaded from the **Owner**'s Return or Home screen (`tally_vouchers.xml`, Excel registers, sales/purchases CSVs, GSTR-1 JSON, source bills, 2026 IMS decisions and credit-note reversals, s.17(5) flags/overrides, dated rule citations, Notice drafts, and `audit_log`).

**Notice**:
A tax or regulatory demand or mismatch intimation (such as DRC-01B, DRC-01C, or ASMT-10) whose reply is drafted from the **Business**'s own books for the **Accountant** to sign.

## Compliance & Reminders

**Compliance Profile**:
The six business facts (entity type, staff count, GST scheme, turnover, food activity, and TDS/trade/factory flags) that determine which laws apply to a **Business**.

**Compliance Task**:
A single dated obligation to file, pay, or renew — generated from the **Compliance Profile**, a **Licence** expiry, forwarded **Compliance Inbox** mail, or created directly by the **Owner**.

**Compliance Inbox**:
The forwarding email address assigned to a **Business** where government and regulator mail is read, linked to **Compliance Tasks**, and cleared of spam or OTPs.

**Licence**:
A business registration or permit (such as FSSAI, Shops & Establishments, Trade, Factory, or Pollution Consent) tracked with its number and renewal date.

## Control & Trust

**Manual Control**:
The rule that nothing is saved, sent, or filed without a person's OK (**Approval Gate**), and that the **Owner** can directly edit **Bill** fields, add or reschedule **Compliance Tasks**, and pause reminders anytime.

**Approval Gate**:
The step where a person must say yes (including with a 4-digit PIN for **Returns** or **JanAI Café** steps) before Lekha.ai acts on **Supplier Reminders**, **Bill Decisions**, **E-way Bills**, or **Returns**.

**Escalation**:
What Lekha.ai does when a rule question cannot be answered from verified sources: **Tax & Accounting** questions go to the linked **Accountant**, while **Licensing & Regulatory** questions (such as FSSAI, Trade, Labour, or IEC) point directly to the official regulator portal and never to an **Accountant**.

**JanAI Café**:
An assisted service desk where an **Operator** helps an **Owner** in person, gated by spoken local-language consent and a Café PIN verified on every action (unified Demo PIN `2468` in demos).

**Filing Status**:
Whether a **Supplier** has filed the return that covers a **Purchase Bill**: filed, not filed, or not checked yet. It is never guessed; it comes only from a GSTR-2B upload, a portal/demo fetch of labelled demo records, a person marking it, or labelled demo data.

**Demo Business**:
A clearly labelled sample **Business** with sample **Bills** and **Compliance Tasks**, kept apart from real data and used only for walkthroughs (*Vijaya Precision Works*, *Manjunath Hardware*, *Annapoorna Canteen & Mess*).
