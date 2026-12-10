# Deterministic compliance engine and direct MSME escalation paths

Statutory due dates, GST slabs, 2026 IMS transitions, CGST s.17(5) blocks, e-way thresholds, and MSME 43B(h) calculations are computed exclusively by pure, tested TypeScript code (`src/gst/` and `src/compliance/library.ts`) rather than AI prompts, ensuring identical inputs always produce identical deadlines and rupee figures. Additionally, when the `rules` or `noticeTriage` agent encounters a question outside the grounded statutory library, it sets `sure: false`, refuses to guess, links official regulator portals for licensing (e.g., FoSCoS / NSWS), and recommends consulting a qualified CA or tax professional when tax interpretation is uncertain.

## Consequences

- `rules-data.ts` and the `rules` agent distinguish grounded statutory rules from out-of-library queries so Lekha never hallucinates state/custom rules (`6/6` eval trap refusal pass rate).
- Credit Guard, Truck Shield, and Returns prose wrappers were consolidated into deterministic TypeScript + localized templates (`bot.{en,hi,kn}.json`), leaving 7 genuinely agentic Lyzr workflows.
- Owners retain manual control via custom Compliance Tasks, 2026 IMS Accept/Reject/Pending toggles, inline Bill edits/Undo, and 1-click Compliance Pack ZIP exports without bypassing deterministic validation (`checkBill`) or `audit_log`.
