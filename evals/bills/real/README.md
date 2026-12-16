# Real shop bills for the evaluation

Drop photos (`.jpg`, `.png`, `.webp`) or PDFs of real bills here, then list each one in `truth.json` (same folder):

```json
[
  { "file": "hardware-shop-01.jpg",
    "truth": { "seller.gstin": "29ABCDE1234F1Z5", "buyer.gstin": "29AAKFV5512R1ZB", "invoice_no": "HS/112",
               "invoice_date": "2026-11-14", "taxable": 12500, "cgst": 1125, "sgst": 1125, "igst": 0, "total": 14750 } }
]
```

- Amounts in rupees. Dates as YYYY-MM-DD.
- Put `null` for anything a person can't read on the bill: the correct answer is for Lekha to ask, so a guess counts as wrong.
- Only use bills you have permission to use. Blur or crop personal details you don't need.

`pnpm eval -- --suite=bills.read` scores them alongside the 50 synthetic bills ("real photos" shows how many were included), and `pnpm eval -- --suite=bills.real` scores real photos on their own. The primary real-photo slot is `evals/real_photos/` (both directories are read by `realCases()`).
