import en from "@/i18n/messages/bot.en.json";
import hi from "@/i18n/messages/bot.hi.json";
import kn from "@/i18n/messages/bot.kn.json";
import webEn from "@/i18n/messages/web.en.json";
import webHi from "@/i18n/messages/web.hi.json";
import webKn from "@/i18n/messages/web.kn.json";
import type { Lang } from "@/db/schema";
import { formatINR } from "@/gst/money";

export type BotKey = keyof typeof en;
const ALL: Record<Lang, Record<string, string>> = { en, hi, kn };

export function tr(lang: Lang, key: BotKey, vars: Record<string, string | number> = {}): string {
  const s = ALL[lang]?.[key] ?? en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

const LOC: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
export const money = (paise: number, lang: Lang) => formatINR(paise, lang);
export const monthName = (period: string, lang: Lang) =>
  new Intl.DateTimeFormat(LOC[lang], { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${period}-01T00:00:00Z`));
export const dmy = (iso: string | null | undefined) => (iso ? `${iso.slice(8, 10)}-${iso.slice(5, 7)}-${iso.slice(0, 4)}` : "—");
export const dateTime = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(`${LOC[lang]}-u-nu-latn`, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(d);

/** Words people type for common commands, in all three languages and in Latin script. */
export const KEYWORDS: Record<string, RegExp> = {
  menu: /^(menu|मेन्यू|मेनू|ಮೆನು|options|start|\/menu)$/i,
  /** Stop the question Lekha is waiting on (bill details, PIN, distance, amounts…). */
  /** "Skip for now" on optional questions (the GSTIN during setup). */
  skip: /^(skip|skip for now|later|बाद में|छोड़ें|छोड़ो|ಆಮೇಲೆ|ಬಿಟ್ಟುಬಿಡಿ)$/i,
  /** Start setup again (only during setup). */
  restart: /^(restart|start over|reset|फिर से शुरू|फिर से शुरू करें|दोबारा शुरू|ಮತ್ತೆ ಶುರು|ಮತ್ತೆ ಶುರು ಮಾಡಿ|ಮರುಪ್ರಾರಂಭ)$/i,
  cancel: /^(cancel|stop|back|exit|\/cancel|रद्द|रद्द करो|रद्द करें|कैंसल|वापस|ರದ್ದು|ರದ್ದುಮಾಡಿ|ಹಿಂದೆ)$/i,
  greeting: /^(hi+|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|helo|hai)\b/i,
  delete: /^(delete|मिटाओ|ಅಳಿಸಿ)$/i,
  export: /^(export|download)$/i,
  logout: /^logout$/i,
  web: /^(web|website|dashboard|वेब|ವೆಬ್)$/i,
  return: /^(return|gstr|रिटर्न|ರಿಟರ್ನ್)$/i,
  credit: /^(credit|itc|क्रेडिट|ಕ್ರೆಡಿಟ್)$/i,
  trucks: /^(eway|e-way|truck|trucks|ई-वे|ಇ-ವೇ)$/i,
  compliance: /^(compliance|due|dues|deadlines|calendar|अनुपालन|कंप्लायंस|ಅನುಸರಣೆ|ಕಂಪ್ಲೈಯನ್ಸ್)$/i,
  inbox: /^(inbox|mail|email|मेल|ईमेल|ಮೇಲ್|ಇಮೇಲ್)$/i,
  language: /^(language|lang|भाषा|ಭಾಷೆ)$/i,
  refer: /^(refer|invite)$/i,
  earnings: /^(earnings|commission)$/i,
  /** "find cement bill", "dhundo ravi", "ಹುಡುಕು …" → group 2 is what to search for. */
  find: /^(find|search|dhundo|dhoondo|खोजो|ढूंढो|ಹುಡುಕು)\s+(.{2,})$/i,
  thanks: /^(thanks|thank you|thx|ok|okay|धन्यवाद|शुक्रिया|ಧನ್ಯವಾದ|👍|🙏)$/i,
};

/** The Ask Lekha suggestions about your own books always open that screen, never the rule library. */
export function suggestionFor(text: string): "return" | "credit" | null {
  for (const w of [webEn, webHi, webKn]) {
    if (text === w.app.ask_s1) return "return";
    if (text === w.app.ask_s2) return "credit";
  }
  return null;
}
