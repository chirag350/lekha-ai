/**
 * "Who we talked to" — real field interviews that shaped Lekha.ai.
 * Privacy note: No university name, city, or state is recorded here.
 * Clearly distinct from the simulated demo businesses (Vijaya Precision Works,
 * Manjunath Hardware, Annapurna Canteen & Mess).
 */
export const RESEARCH_IS_DRAFT = false;

export type Talk = {
  /** Who, in a few words. */
  who: string;
  /** What happened, as one narrated sentence. */
  said: string;
  /** What we built or changed because of it. */
  changed: string;
};

export const TALKS: Talk[] = [
  {
    who: "Campus canteen operator",
    said: "A campus canteen skipped its annual food licence return because it had no sales. The operator later paid a ₹20,000 fine.",
    changed: "Lekha asks about food licences and sets reminders for returns and fees.",
  },
  {
    who: "Hostel mess manager",
    said: "A hostel mess manager kept supplier bills on paper and received staff and licence reminders by email.",
    changed: "Forward bills and notices to one inbox. Due dates go on the calendar.",
  },
  {
    who: "Workshop and shop owners",
    said: "Owners said late supplier filings held up their tax credit. Payments to small suppliers sometimes went past 45 days.",
    changed: "Lekha flags missing bills and supplier payments that are coming due.",
  },
  {
    who: "Workshop staff and drivers",
    said: "Staff and drivers often speak Hindi or Kannada at work. Owners want to approve what gets sent.",
    changed: "Staff can send voice notes. Owners use their PIN to approve filings and reminders.",
  },
];
