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
    who: "Small packaged food brand",
    said: "A small, unlaunched packaged food brand and relabeller skipped its annual food licence return because it had not started selling yet, and paid a ₹20,000 fine.",
    changed: "Lekha tracks food licences and reminds owners about annual returns and fees, even before sales begin.",
  },
  {
    who: "Campus canteen and hostel mess",
    said: "A campus canteen and a hostel mess told us their biggest headache was dealing with compliance notices and keeping track of paper bills handed to them physically by suppliers.",
    changed: "Snap paper bills or forward notices to one inbox; due dates and reply steps go straight to the calendar.",
  },
  {
    who: "Workshop and shop owners",
    said: "Workshop and shop owners said late supplier filings held up their tax credit, and payments to small suppliers sometimes slipped past 45 days.",
    changed: "Lekha flags missing supplier filings and 45-day payment deadlines before tax credit is lost.",
  },
  {
    who: "Workshop staff and drivers",
    said: "Staff and drivers often speak Hindi or Kannada at work, while owners want final approval over anything sent or filed.",
    changed: "Staff send voice notes in their own language; owners use their PIN to approve filings and reminders.",
  },
];
