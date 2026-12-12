# Compliance beyond GST

Lekha keeps one dated list per business of everything it must file, pay or renew, and reads both vendor PDFs and government/tax mail the owner forwards to their business's `hi+<code>@lekhaai.xyz` address (with `hi@lekhaai.xyz` as the base mailbox). Web: **Compliance** tab (`/app/compliance`, `/app/compliance/inbox`). Chat: "compliance" / "inbox" or the menu. Owners can also download a 1-click Compliance Pack ZIP (`tally_vouchers.xml`, Excel registers, CSVs, GSTR-1 JSON, source bills, 2026 IMS decisions, s.17(5) overrides, rule citations, Notice drafts, and `audit_log`) from Home or the Return page to share with their own CA.

## How the list is made

1. **Seven questions** (`src/compliance/profile.ts`): business type, staff, GST scheme, turnover, food licence tier, and four toggles (TDS, import/export, factory, food manufacturer/repacker/importer). Stored as `businesses.compliance_profile`.
2. **The library** (`src/compliance/library.ts`, pure and tested — 34 statutory items): each item has a rule for who it applies to, a
   function that gives its due dates, a legal source with a link, and text in en/hi/kn (`cmp_lib` in the web
   messages). Items with no fixed date (state professional tax outside Karnataka, appointment letters, shop and
   factory licences) appear under "Also check".
3. **Tasks** (`compliance_tasks`, `src/compliance/tasks.ts`): `syncTasks` plans from 60 days back to 400 days ahead
   and upserts one row per `(business, code, period)`. Licences add renewal tasks 60 days before expiry. Mail adds
   its own deadlines (`code = MAIL`), and owners can add, reschedule, or delete custom tasks (`code = CUSTOM`) and mark/undo tasks (`doneVia` tracks `"mail"`, `"lekha"`, or `"person"`). GSTR-1/3B tasks close themselves when the return is filed in Lekha.
4. **Reminders** (`complianceTick`, every scheduler run, once a day per business): one grouped message 7 days before, 1 day before, and when overdue on the owner's channel (and 30/7/1 days before for food licence renewal/annual fee/Form D-1). Owners can pause or resume reminders anytime (`businesses.reminders_paused`). Demo businesses never get messages.

| Area | Items | Applies when |
|---|---|---|
| GST | GSTR-1, GSTR-3B (monthly or QRMP 22nd/24th), PMT-06, CMP-08, GSTR-4, GSTR-9 (> ₹2 cr), GSTR-9C (> ₹5 cr) | GST scheme, turnover |
| Income tax | Advance tax (15 Jun/Sep/Dec/Mar), ITR (31 Aug, or 31 Oct with audit / company), tax audit (30 Sep) | everyone; audit items when turnover is above ₹10 crore; ITR on 31 Oct for audited businesses and companies |
| TDS | Deposit by the 7th (March: 30 Apr), Form 138/140 by 31 Jul/Oct/Jan/May, Forms 130/131 | "We deduct TDS" |
| Payroll | Wages by the 7th, PF (20+ staff) and ESI (10+) by the 15th, Karnataka PT by the 20th + ₹2,500 enrolment by 30 Apr | staff band, State |
| Food | Annual FoSCoS fee (all FSSAI holders, post-April 2026 deemed-suspension rule) + FSSAI Form D-1 by 31 May (₹100/day capped at 5× annual fee) | Registration / State / Central licence (Form D-1 for licensed manufacturers, repackers & importers only) |
| Company / LLP | DPT-3, AGM, ADT-1, AOC-4, MGT-7, MSME-1 (30 Apr / 31 Oct), DIR-3 KYC (every 3 years); LLP Form 11 and 8 | entity |
| Trade | IEC update April–June | "We import or export" |
| Licences | any licence with an expiry: renewal task | added by hand or from a mail |

Rules checked on 6 Dec 2026, including: Income-tax Act 2025 in force from 1 Apr 2026 (TDS forms renamed),
ITR for non-audit business moved to 31 Aug (Finance Act 2026), the four labour codes from 21 Nov 2025, DIR-3 KYC
once every three years from 31 Mar 2026, Karnataka PT ₹200/month above ₹25,000 from 1 Apr 2025, GSTR-9 optional up
to ₹2 crore, FSSAI perpetual licence annual FoSCoS fee from 1 Apr 2026, and MSME Section 43B(h) 15/45-day payment rule. The government sometimes extends dates; Lekha reminds by the date in the law and says so on the page.
Ask Lekha answers these topics from the same sources (49 total rules in `src/gst/rules-data.ts`; eval
`rules.compliance`, 16 questions in `evals/datasets/compliance.json`).

## The inbox

```
owner's mailbox ──(forward / auto-forward)──▶ hi@lekhaai.xyz (IMAP)
        │                                         │ every 5 min: inboxTick (QStash cron → /api/cron/tick)
        ▼                                         ▼
  hi+<code>@lekhaai.xyz            route: plus code → registered sender address → Gmail confirmation
                                                  │ unmatched → kept 30 days as sender + subject only, never read
                                                  ▼
                                   OTP / login code OR bulk marketing (List-Unsubscribe, no files) → dropped deterministically, never sent to AI
                                                  ▼
                                   Lyzr "Lekha Compliance Inbox" agent (text + up to 2 PDF/photo attachments)
                                                  ▼
                 not compliance → body and files deleted   ·   compliance → summary, steps, date, amount,
                                                                 reference; task added / linked / closed,
                                                                 licence recorded, owner told if urgent
```

- **Matching a mail to a business.** Each business has a code; with plus addressing on, its address is
  `hi+<code>@lekhaai.xyz`. Otherwise (or as well) the owner registers the addresses they forward from on the inbox
  page: a hand-forward has that address in From; an automatic forward keeps the government sender in From but
  has the business's address in To / Delivered-To / X-Forwarded-For.
- **Gmail** asks the forwarding address to confirm first. That mail comes from Google, so it is matched by the
  Gmail address that asked (it must be registered) and shown in the inbox with its code, without AI.
- **Blocked before AI / not stored:** OTPs (`isOtp`), non-`.gov.in`/`.nic.in` bulk marketing newsletters with `List-Unsubscribe` and no attachments (`isBulkMarketing`), the body and files of non-compliance mail, and anything matching no business.
  The agent is told the mail is untrusted and may not follow instructions in it.
- **No mailbox yet?** The page still works: paste a mail, or add a `.eml`, PDF or photo.
- **Bills in mail:** an attached supplier bill can be sent to Bills with one tap (normal bill reading).
- POP3 is not used: IMAP works with every provider that offers POP3, and lets Lekha mark mail as read on the
  server instead of deleting it.

## Setting up hi@lekhaai.xyz

1. Create the mailbox with any provider that offers IMAP (Google Workspace, Zoho Mail, Fastmail, Migadu…).
   Google Workspace and Zoho need an **app password** for IMAP.
2. Set these on Vercel (and in `.env` locally), then redeploy:

   ```
   INBOX_ADDRESS=hi@lekhaai.xyz
   INBOX_IMAP_HOST=imap.zoho.in        # imap.gmail.com, imap.fastmail.com, imap.migadu.com …
   INBOX_IMAP_PORT=993
   INBOX_IMAP_TLS=on                   # "off" for plain IMAP with STARTTLS (port 143)
   INBOX_IMAP_USER=hi@lekhaai.xyz
   INBOX_IMAP_PASSWORD=<app password>
   INBOX_IMAP_MAILBOX=INBOX
   INBOX_PLUS_ADDRESSING=on            # off if the provider rejects hi+code@ addresses
   LYZR_AGENT_INBOX=<from pnpm lyzr:setup>
   ```
3. `pnpm lyzr:setup` creates the Inbox agent in Lyzr and writes its ID (without it, the same instructions run on
   the fallback LLM).
4. Test: open **Compliance → Inbox**, press **Check now**, then forward any GST portal mail from a registered
   address. It shows up read within one cron run (5 minutes).

## Database

Additive only: `businesses.compliance_profile`, `businesses.inbox_code`, and the tables `business_emails`,
`compliance_tasks`, `licences`, `inbound_emails`. `pnpm db:push` creates them; `pnpm db:guards`
(`src/db/guards.sql`) adds them to an existing database with `if not exists`.
