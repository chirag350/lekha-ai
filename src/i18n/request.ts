import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const LOCALES = ["en", "hi", "kn"] as const;
export type Locale = (typeof LOCALES)[number];

export default getRequestConfig(async () => {
  const c = (await cookies()).get("lang")?.value;
  const locale: Locale = (LOCALES as readonly string[]).includes(c ?? "") ? (c as Locale) : "en";
  return { locale, messages: (await import(`./messages/web.${locale}.json`)).default };
});
