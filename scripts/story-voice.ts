/**
 * Records story mode's narration with Sarvam Bulbul, one MP3 per line.
 *   pnpm story:voice            → record new or changed lines only
 *   pnpm story:voice --force    → record everything again
 * Files are named by a hash of (voice, text), so editing a line re-records just that line. With ffmpeg installed,
 * silence at both ends is trimmed and loudness is evened out so the cast sounds like one recording.
 * Writes public/story/voice/*.mp3 and src/story/voice-manifest.json (commit both).
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CAST, CHAPTERS, spoken } from "@/story/script";

const MODEL = process.env.SARVAM_TTS_MODEL || "bulbul:v4-flash";
const KEY = process.env.SARVAM_API_KEY;
const DIR = "public/story/voice";
const MANIFEST = "src/story/voice-manifest.json";
const force = process.argv.includes("--force");

const has = (bin: string) => { try { execFileSync(bin, ["-version"], { stdio: "ignore" }); return true; } catch { return false; } };
const FFMPEG = has("ffmpeg") && has("ffprobe");

async function tts(text: string, speaker: string, lang: string, pace?: number): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": KEY!, "content-type": "application/json" },
      body: JSON.stringify({ text, target_language_code: lang, model: MODEL, speaker, ...(pace ? { pace } : {}), output_audio_codec: "mp3" }),
    });
    if (res.ok) return Buffer.from(((await res.json()) as { audios: string[] }).audios.join(""), "base64");
    const body = (await res.text()).slice(0, 300);
    if (attempt >= 4 || (res.status < 500 && res.status !== 429)) throw new Error(`Sarvam TTS ${res.status}: ${body}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

/** Trim leading/trailing silence, even out loudness, write a small mono MP3. */
function polish(raw: Buffer, out: string) {
  if (!FFMPEG) { writeFileSync(out, raw); return; }
  const tmp = `${out}.raw.mp3`;
  writeFileSync(tmp, raw);
  const trim = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05";
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp,
    "-af", `${trim},areverse,${trim},areverse,loudnorm=I=-17:TP=-1.5:LRA=9`,
    "-ac", "1", "-ar", "44100", "-b:a", "64k", out]);
  rmSync(tmp);
}

function durationMs(file: string): number {
  if (FFMPEG) {
    const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim();
    return Math.round(Number(s) * 1000);
  }
  return Math.round((readFileSync(file).length * 8) / 64); // rough: assume ~64 kbps
}

async function main() {
  if (!KEY) throw new Error("SARVAM_API_KEY is not set in .env.local");
  if (!FFMPEG) console.warn("ffmpeg/ffprobe not found: saving Sarvam's audio as is, durations estimated.");
  mkdirSync(DIR, { recursive: true });

  const jobs = CHAPTERS.flatMap((c) => c.lines.map((l, i) => {
    const cast = CAST[l.voice ?? "narrator"];
    const text = spoken(l);
    const hash = createHash("sha1").update([MODEL, cast.speaker, cast.lang, cast.pace ?? "", text].join("|")).digest("hex").slice(0, 12);
    return { key: `${c.id}.${i}`, text, cast, file: `${hash}.mp3` };
  }));

  let made = 0;
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j = queue.shift(); j; j = queue.shift()) {
      const out = join(DIR, j.file);
      if (!force && existsSync(out)) continue;
      polish(await tts(j.text, j.cast.speaker, j.cast.lang, j.cast.pace), out);
      made++;
      console.log(`recorded ${j.key.padEnd(10)} ${j.text.slice(0, 70)}`);
    }
  }));

  const lines: Record<string, { src: string; ms: number; t: string }> = {};
  for (const j of jobs) lines[j.key] = { src: `/story/voice/${j.file}`, ms: durationMs(join(DIR, j.file)), t: j.text };
  writeFileSync(MANIFEST, JSON.stringify({ model: MODEL, lines }, null, 1) + "\n");

  const keep = new Set(jobs.map((j) => j.file));
  const stale = readdirSync(DIR).filter((f) => f.endsWith(".mp3") && !keep.has(f));
  for (const f of stale) rmSync(join(DIR, f));

  const total = Object.values(lines).reduce((s, l) => s + l.ms, 0);
  console.log(`\n${made} recorded, ${jobs.length - made} reused, ${stale.length} removed. Narration: ${Math.floor(total / 60000)} min ${Math.round((total % 60000) / 1000)} s.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
