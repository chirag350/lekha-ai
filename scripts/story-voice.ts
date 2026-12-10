/**
 * Records story mode's narration with Sarvam Bulbul, one MP3 per line.
 *   pnpm story:voice            → record new or changed lines only
 *   pnpm story:voice --force    → record everything again
 * Pre-normalizes currency, dates, and statutory codes, passes `enable_preprocessing: true`,
 * trims silence with ffmpeg, and writes static MP3s under public/story/voice/*.mp3 +
 * src/story/voice-manifest.json so /story plays with zero runtime TTS API calls.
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

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function underHundred(n: number): string {
  if (n < 20) return ONES[n];
  return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(" ");
}

function underThousand(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return [h ? `${ONES[h]} hundred` : "", rem ? underHundred(rem) : ""].filter(Boolean).join(" ");
}

function indianNumberWords(n: number): string {
  if (n === 0) return "zero";
  const parts: string[] = [];
  const cr = Math.floor(n / 10_000_000);
  if (cr) { parts.push(`${indianNumberWords(cr)} crore`); n %= 10_000_000; }
  const lk = Math.floor(n / 100_000);
  if (lk) { parts.push(`${underHundred(lk)} lakh`); n %= 100_000; }
  const th = Math.floor(n / 1_000);
  if (th) { parts.push(`${underHundred(th)} thousand`); n %= 1_000; }
  if (n) parts.push(underThousand(n));
  return parts.join(" ").trim();
}

/** Ensures symbols, rupees, sections, and acronyms read cleanly without letter-by-letter glitches. */
export function normalizeSpeechText(input: string, lang: "en-IN" | "kn-IN"): string {
  if (lang === "kn-IN") return input;
  return input
    .replace(/₹\s?([\d,]+)/g, (_, num) => {
      const val = Number(String(num).replace(/,/g, ""));
      return Number.isFinite(val) ? `${indianNumberWords(val)} rupees` : num;
    })
    .replace(/\bDRC-01C\b/g, "D R C zero one C")
    .replace(/\bGSTR-(\d[A-Z]?)\b/g, "G S T R $1")
    .replace(/\bFSSAI\b/g, "F S S A I")
    .replace(/\bFoSCoS\b/g, "Foscos")
    .replace(/\bTRACES\b/g, "Traces")
    .replace(/\bForm D-1\b/g, "Form D one")
    .replace(/\b43B\(h\)\b/g, "forty-three B h")
    .replace(/\bs\.17\(5\)\b/gi, "Section seventeen subsection five")
    .replace(/\bSection 17\(5\)/gi, "Section seventeen subsection five")
    .replace(/\bSection 129\b/gi, "Section one twenty-nine")
    .replace(/\bEPF\/ESI\b/g, "E P F and E S I")
    .replace(/\bPF\/ESI\b/g, "P F and E S I")
    .replace(/\bTDS\b/g, "T D S")
    .replace(/\bESI\b/g, "E S I")
    .replace(/\bEPF\b/g, "E P F")
    .replace(/\bIMS\b/g, "I M S")
    .replace(/\bEN\s*\/\s*HI\s*\/\s*KN\b/g, "English, Hindi, and Kannada")
    .replace(/\/judges\b/g, "the judges page")
    .replace(/\/evals\b/g, "the evals page")
    .replace(/hi@lekhaai\.xyz/g, "hi at lekhaai dot x y z")
    .replace(/\s+/g, " ")
    .trim();
}

async function tts(text: string, speaker: string, lang: string, pace?: number): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": KEY!, "content-type": "application/json" },
      body: JSON.stringify({
        text,
        target_language_code: lang,
        model: MODEL,
        speaker,
        ...(pace ? { pace } : {}),
        enable_preprocessing: true,
        output_audio_codec: "mp3",
      }),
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
  return Math.round((readFileSync(file).length * 8) / 64);
}

async function main() {
  if (!KEY) throw new Error("SARVAM_API_KEY is not set in .env.local");
  if (!FFMPEG) console.warn("ffmpeg/ffprobe not found: saving Sarvam's audio as is, durations estimated.");
  mkdirSync(DIR, { recursive: true });

  const jobs = CHAPTERS.flatMap((c) => c.lines.map((l, i) => {
    const cast = CAST[l.voice ?? "narrator"];
    const scriptText = spoken(l);
    const ttsText = normalizeSpeechText(scriptText, cast.lang);
    const hash = createHash("sha1")
      .update([MODEL, cast.speaker, cast.lang, cast.pace ?? "", "prep=true", ttsText].join("|"))
      .digest("hex")
      .slice(0, 12);
    return { key: `${c.id}.${i}`, scriptText, ttsText, cast, file: `${hash}.mp3` };
  }));

  let made = 0;
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j = queue.shift(); j; j = queue.shift()) {
      const out = join(DIR, j.file);
      if (!force && existsSync(out)) continue;
      polish(await tts(j.ttsText, j.cast.speaker, j.cast.lang, j.cast.pace), out);
      made++;
      console.log(`recorded ${j.key.padEnd(10)} ${j.ttsText.slice(0, 75)}`);
    }
  }));

  // Store `scriptText` in `t` so `voiceFor()` in StoryMode matches `spoken(line)` cleanly.
  const lines: Record<string, { src: string; ms: number; t: string }> = {};
  for (const j of jobs) lines[j.key] = { src: `/story/voice/${j.file}`, ms: durationMs(join(DIR, j.file)), t: j.scriptText };
  writeFileSync(MANIFEST, JSON.stringify({ model: MODEL, lines }, null, 1) + "\n");

  const keep = new Set(jobs.map((j) => j.file));
  const stale = readdirSync(DIR).filter((f) => f.endsWith(".mp3") && !keep.has(f));
  for (const f of stale) rmSync(join(DIR, f));

  const total = Object.values(lines).reduce((s, l) => s + l.ms, 0);
  console.log(`\n${made} recorded, ${jobs.length - made} reused, ${stale.length} removed. Narration: ${Math.floor(total / 60000)} min ${Math.round((total % 60000) / 1000)} s.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
