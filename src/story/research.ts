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
    who: "Campus canteen operator (field interview)",
    said: "A campus canteen operator we interviewed skipped an annual FSSAI filing assuming a slow cycle needed nothing — and later paid a twenty-thousand-rupee fine when penalties compounded.",
    changed: "Onboarding checks food/canteen licences immediately and schedules T-30, T-7, and T-1 reminders for Form D-1 and FoSCoS annual fees.",
  },
  {
    who: "University hostel mess manager (field interview)",
    said: "A university hostel mess manager showed us vendor bills, EPF/ESI alerts, and municipal licence mail scattered across paper folders and personal email threads.",
    changed: "Built the hi@lekhaai.xyz forwarding inbox to extract both vendor bills and government mail straight onto one monthly calendar.",
  },
  {
    who: "Small workshop & trading owners (field interviews)",
    said: "Shop owners told us unfiled supplier bills lock up tens of thousands in GST credit silently, and MSME vendor dues slip past forty-five days without warning.",
    changed: "Built Credit & IMS Tracking plus 43B(h) supplier cutoff alerts, drafting polite reminders that only go out after the owner taps send.",
  },
  {
    who: "Shop floor & delivery staff (field interviews)",
    said: "Operators and drivers speak Hindi or Kannada on the move and dislike complex forms, while owners refuse any tool that submits data without explicit approval.",
    changed: "Added Sarvam voice replies, 8-hour e-way checks, inline bill editing, and a 4-digit owner PIN gate for every filing or external message.",
  },
];
