import { CHAPTERS, spoken } from "./script";
import manifest from "./voice-manifest.json";

/** Pause between lines and between chapters, in ms (story mode uses the same numbers). */
export const GAP = 420;
export const TURN = 1300;

const VOICE = (manifest as { lines: Record<string, { ms: number; t: string }> }).lines;

/** Length of the narrated story in whole minutes, from the recordings (reading time where a line isn't recorded). */
export function storyMinutes() {
  let ms = 0;
  for (const c of CHAPTERS) c.lines.forEach((l, i) => {
    const e = VOICE[`${c.id}.${i}`];
    ms += (e && e.t === spoken(l) ? e.ms : Math.max(2200, l.text.split(/\s+/).length * 330)) + GAP;
  });
  return Math.round(ms / 60000);
}
