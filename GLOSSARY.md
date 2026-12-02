# Lekha.ai

An AI clerk for small Indian businesses: the Owner sends bills, Lekha.ai does the GST paperwork, and a person approves anything that matters.

## People

**Owner**:
The person who runs a **Business** and talks to Lekha.ai, mostly on WhatsApp. One phone number belongs to exactly one Owner and one **Business**.
_Avoid_: User, customer, merchant

**Business**:
One GST-registered enterprise, identified by one GSTIN, that files monthly.
_Avoid_: Account, company, client (except from the **Accountant**'s point of view)

**Accountant**:
A person with an account who looks after many **Businesses** and can approve their **Returns**.
_Avoid_: CA (in copy), bookkeeper

**Supplier**:
A business the **Owner** buys from. It never uses Lekha.ai; it only receives **Supplier Reminders** that the **Owner** forwards.
_Avoid_: Vendor, seller

**Transporter**:
The person moving goods for a **Sale Bill**. Has no account and uses only a one-time link to add a vehicle number.
_Avoid_: Driver, logistics partner

## Paperwork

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

**E-way Bill**:
The digital permit that must travel with goods on a **Sale Bill** above the legal value limit.

**Return**:
The monthly GST filing for a **Business**, drafted as GSTR-1 and GSTR-3B. Every number in it points back to its **Bills**.
_Avoid_: Filing (as a noun), report

**Approval Gate**:
The step where a person must say yes before Lekha.ai acts. It covers **Supplier Reminders**, **Bill Decisions**, **E-way Bills** and **Returns**.

**Filing Status**:
Whether a **Supplier** has filed the return that covers a **Purchase Bill**: filed, not filed, or not checked yet. It is never guessed; it comes only from a GSTR-2B upload, a person marking it, or labelled demo data.

**Demo Business**:
A clearly labelled sample **Business** with sample **Bills**, kept apart from real data and used only for walkthroughs.

## Growth

**Referral**:
The link between an **Accountant** and a **Business** that joined through that **Accountant**'s personal link.
_Avoid_: Invite, affiliate

**Commission**:
Money an **Accountant** earns from a **Referral**: a one-time amount when the **Business** approves its first **Return**, plus a share of its paid plan for twelve months.
_Avoid_: Bonus, reward, payout (a payout is when a **Commission** is paid)
