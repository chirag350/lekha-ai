import { createHash } from "node:crypto";
import { sessionUser } from "@/lib/session";
import { voiceEnabled, textToSpeech } from "@/voice/sarvam";
import { getFile, putFile } from "@/lib/storage";
import type { Lang } from "@/db/schema";
import en from "@/i18n/messages/web.en.json";
import hi from "@/i18n/messages/web.hi.json";
import kn from "@/i18n/messages/web.kn.json";

const TEXT: Record<Lang, string> = { en: en.janai.consent_text, hi: hi.janai.consent_text, kn: kn.janai.consent_text };

/** The consent text read aloud by Sarvam Bulbul (cached). 204 when voice isn't set up: the page shows the text only. */
export async function GET(req: Request) {
  const op = await sessionUser();
  if (!op || op.role !== "janai_operator") return new Response(null, { status: 401 });
  const q = new URL(req.url).searchParams.get("lang");
  const lang: Lang = q === "hi" || q === "kn" ? q : "en";
  if (!voiceEnabled()) return new Response(null, { status: 204 });
  const key = `tts/consent-${lang}-${createHash("sha1").update(TEXT[lang]).digest("hex").slice(0, 10)}.mp3`;
  let audio: Buffer;
  try { audio = await getFile(key); }
  catch {
    try { audio = await textToSpeech(TEXT[lang], lang); await putFile(key, audio, "audio/mpeg"); }
    catch (e) { console.error("consent tts", e); return new Response(null, { status: 204 }); }
  }
  return new Response(new Uint8Array(audio), { headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" } });
}
