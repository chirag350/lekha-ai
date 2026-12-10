import webEn from "@/i18n/messages/web.en.json";
import webHi from "@/i18n/messages/web.hi.json";
import webKn from "@/i18n/messages/web.kn.json";
import type { Lang } from "@/db/schema";
import { CUSTOM, MAIL } from "./library";

type Lib = Record<string, { t: string; w: string; p: string }>;
const LIBS: Record<Lang, Lib> = {
  en: (webEn as unknown as { cmp_lib: Lib }).cmp_lib,
  hi: (webHi as unknown as { cmp_lib: Lib }).cmp_lib,
  kn: (webKn as unknown as { cmp_lib: Lib }).cmp_lib,
};
const CMP: Record<Lang, Record<string, string>> = {
  en: (webEn as unknown as { cmp: Record<string, string> }).cmp,
  hi: (webHi as unknown as { cmp: Record<string, string> }).cmp,
  kn: (webKn as unknown as { cmp: Record<string, string> }).cmp,
};

/** Renewal tasks are RENEW_<LICENCE KIND>. */
export const renewKind = (code: string) => (code.startsWith("RENEW_") ? code.slice(6).toLowerCase() : null);

/** A task's plain title in the owner's language, outside React (bots, reminders). */
export function taskTitle(lang: Lang, code: string, own?: string | null): string {
  if (code === MAIL || code === CUSTOM) return own ?? "—";
  const kind = renewKind(code);
  if (kind) return (CMP[lang].renew ?? CMP.en.renew).replace("{licence}", CMP[lang][`lic_${kind}`] ?? CMP.en[`lic_${kind}`] ?? kind);
  return LIBS[lang][code]?.t ?? LIBS.en[code]?.t ?? code;
}

/** A plain "cmp.*" message outside React. */
export const cmpText = (lang: Lang, key: string) => CMP[lang][key] ?? CMP.en[key] ?? key;
