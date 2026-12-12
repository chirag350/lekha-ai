import { CHAPTERS, spoken, type Chapter, type Line } from "./script";
import manifest from "./voice-manifest.json";

/** Pause between lines and between chapters, in ms (story mode uses the same numbers). */
export const GAP = 420;
export const TURN = 1300;

const VOICE = (manifest as { lines: Record<string, { ms: number; t: string }> }).lines;

/** Reading time when there's no recording: about 3 words a second, never under 2.2 s. */
export const readMs = (l: Line) => Math.max(2200, l.text.split(/\s+/).length * 330);

export function lineMs(ch: Chapter, i: number): number {
  const e = VOICE[`${ch.id}.${i}`];
  return e && e.t === spoken(ch.lines[i]) ? e.ms : readMs(ch.lines[i]);
}

export function chapterMs(ch: Chapter): number {
  return ch.lines.reduce((s, _, i) => s + lineMs(ch, i) + GAP, 0);
}

/** Formats milliseconds consistently as "X min YY s" across `/` and `/story`. */
export function formatDuration(ms: number): string {
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m} min ${String(s).padStart(2, "0")} s`;
}

/** Total ms of the narrated shop story (excludes the final "For Judges" technical act). */
export function shopStoryMs(): number {
  return CHAPTERS.filter((c) => c.act !== "judges").reduce((s, c) => s + chapterMs(c), 0);
}

/** Total ms of the full walkthrough including the "For Judges" chapters. */
export function fullStoryMs(): number {
  return CHAPTERS.reduce((s, c) => s + chapterMs(c), 0);
}

/** Length of the shop story in whole minutes (backward-compatible helper). */
export function storyMinutes(): number {
  return Math.round(shopStoryMs() / 60000);
}
