import { env } from "@/lib/env";
import type { Lang } from "@/db/schema";

const BASE = "https://api.sarvam.ai";
const CODE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
const SPEAKER: Record<Lang, string> = { en: "aparna_en_companion", hi: "simran_hi_assistant", kn: "chaitra_kn_conversation" };

export const voiceEnabled = () => Boolean(env.SARVAM_API_KEY);

export async function speechToText(audio: { bytes: Buffer; mime: string }): Promise<{ text: string; lang: Lang | null }> {
  if (!env.SARVAM_API_KEY) throw new Error("SARVAM_API_KEY is not set");
  const form = new FormData();
  const ext = audio.mime.includes("ogg") ? "ogg" : audio.mime.includes("mpeg") ? "mp3" : audio.mime.includes("webm") ? "webm" : "wav";
  form.append("file", new Blob([new Uint8Array(audio.bytes)], { type: audio.mime.split(";")[0] }), `voice.${ext}`);
  form.append("model", env.SARVAM_STT_MODEL);
  form.append("mode", "transcribe");
  form.append("language_code", "unknown");
  const res = await fetch(`${BASE}/speech-to-text`, { method: "POST", headers: { "api-subscription-key": env.SARVAM_API_KEY }, body: form });
  if (!res.ok) throw new Error(`Sarvam STT ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { transcript: string; language_code?: string };
  const code = data.language_code?.slice(0, 2);
  return { text: data.transcript, lang: code === "kn" || code === "hi" || code === "en" ? code : null };
}

export async function textToSpeech(text: string, lang: Lang): Promise<Buffer> {
  if (!env.SARVAM_API_KEY) throw new Error("SARVAM_API_KEY is not set");
  const clean = text.replace(/[*_~`]/g, "").slice(0, 2400);
  const res = await fetch(`${BASE}/text-to-speech`, {
    method: "POST",
    headers: { "api-subscription-key": env.SARVAM_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({
      text: clean,
      target_language_code: lang === "en" ? "en-IN" : CODE[lang],
      model: env.SARVAM_TTS_MODEL,
      speaker: SPEAKER[lang],
      pace: 1.1,
      enable_preprocessing: true,
      output_audio_codec: "mp3",
    }),
  });
  if (!res.ok) throw new Error(`Sarvam TTS ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { audios: string[] };
  return Buffer.from(data.audios.join(""), "base64");
}
