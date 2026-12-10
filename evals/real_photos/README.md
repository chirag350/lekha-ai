# Real Phone Photos Eval Slot (`real_photos`)

Drop 10 real smartphone photos (`.jpg`, `.png`, `.webp`, or `.pdf`) of crumpled, folded, or low-light Indian GST bills here and list their ground-truth fields in `truth.json`:

```json
[
  {
    "file": "bill-01.jpg",
    "truth": {
      "seller.gstin": "29ABCDE1234F1Z5",
      "buyer.gstin": "29AAKFV5512R1ZB",
      "invoice_no": "INV/26/104",
      "invoice_date": "2026-11-18",
      "taxable": 4200,
      "cgst": 378,
      "sgst": 378,
      "igst": 0,
      "total": 4956
    }
  }
]
```

## Notes
- Use rupee values (numbers, not paise) and `YYYY-MM-DD` dates.
- Put `null` for `invoice_no` (or any illegible field) if creased/smudged: Lekha is scored as **correct** when it abstains/asks instead of guessing.
- Run separately or alongside the 50 synthetic bills:
  - `pnpm eval -- --suite=bills.real`
  - `pnpm eval` (scores `bills.read` and `bills.real` together and publishes to `/evals` & `/judges`)
