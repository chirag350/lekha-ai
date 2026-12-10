# Deterministic compliance dates and split escalation paths

Statutory due dates and GST calculations are computed exclusively by pure, tested TypeScript code (`src/gst/` and `src/compliance/library.ts`) rather than AI prompts, ensuring identical inputs always produce identical deadlines and rupee figures. Additionally, when the rule-answering agent cannot verify an answer from the dated rule library, uncertain questions split by domain: tax, audit, and financial-filing questions escalate to the Business's linked Accountant, whereas operational and licensing questions (such as FSSAI, Shops & Establishments, Trade, Pollution, Labour, and IEC) never escalate to an Accountant and instead point directly to the official regulator portal.

## Consequences

- `rules-data.ts` and the `rules` agent schema distinguish `tax_accounting` from `regulatory_licensing` so non-tax queries never create `/ca/questions` tickets or tell Owners to "ask your accountant".
- Owners retain Manual Control via custom Compliance Tasks and inline Bill edits without bypassing deterministic validation (`checkBill`) or the append-only `audit_log`.
