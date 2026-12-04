/**
 * "Who we talked to" (story chapter 15).
 *
 * DRAFT. These three notes are placeholders written to show the shape of the chapter. They are not real
 * conversations. Before the finale, the team replaces each note with what they actually heard (keep the
 * three fields), then sets RESEARCH_IS_DRAFT to false and runs `pnpm story:voice` to re-record the lines.
 * While the flag is on, the story shows a visible "Draft" label on this chapter.
 */
export const RESEARCH_IS_DRAFT = true;

export type Talk = {
  /** Who, in a few words. No names unless they agreed. */
  who: string;
  /** What they told us, as one narrated sentence. */
  said: string;
  /** What we built or changed because of it. */
  changed: string;
};

export const TALKS: Talk[] = [
  {
    who: "A hardware shop owner",
    said: "A hardware shop owner told us his bills sit in a drawer until his accountant visits, and he only hears about a problem when she calls.",
    changed: "Lekha checks every bill the day it arrives.",
  },
  {
    who: "An accountant for small shops",
    said: "An accountant said the slowest part of her month is chasing clients for bills, and then chasing their suppliers.",
    changed: "The supplier reminder, and the accountant's console.",
  },
  {
    who: "A relative who runs a trading business",
    said: "A relative who runs a trading business never types. He sends voice notes, half in Hindi, half in English.",
    changed: "Voice notes in, and replies in the language he used.",
  },
];
