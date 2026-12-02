"use server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { sessionUser } from "@/lib/session";
import { LOCALES, type Locale } from "@/i18n/request";

export async function setLanguage(lang: Locale) {
  if (!LOCALES.includes(lang)) return;
  (await cookies()).set("lang", lang, { path: "/", maxAge: 365 * 24 * 3600, sameSite: "lax" });
  const user = await sessionUser();
  if (user) await db.update(t.users).set({ lang }).where(eq(t.users.id, user.id));
}
