import { eq } from "drizzle-orm";
import { db, t, eraseWithAudit } from "@/db";
import type { Inbound } from "@/channels/types";
import type { User } from "./ctx";

export async function resolveUser(inb: Inbound): Promise<User> {
  const f = inb.from;
  let user: User | undefined;
  if (f.webUserId) user = await db.query.users.findFirst({ where: eq(t.users.id, f.webUserId) });
  else if (f.phone) user = await db.query.users.findFirst({ where: eq(t.users.phone, f.phone) });
  else if (f.telegramChatId) user = await db.query.users.findFirst({ where: eq(t.users.telegramChatId, f.telegramChatId) });
  if (user) return user;
  if (f.webUserId) throw new Error("web user missing");
  const [created] = await db.insert(t.users).values({
    phone: f.phone ?? null, telegramChatId: f.telegramChatId ?? null, name: f.name ?? null,
  }).onConflictDoNothing().returning();
  return created ?? (await resolveUser(inb));
}

/** Telegram user shared a phone number: join this chat to the WhatsApp account with that number, if one exists. */
export async function linkPhone(user: User, phone: string): Promise<User> {
  const existing = await db.query.users.findFirst({ where: eq(t.users.phone, phone) });
  if (existing && existing.id !== user.id) {
    const chat = user.telegramChatId;
    // Merging a just-created Telegram account into the existing one: its audit rows (if any) go with it.
    await eraseWithAudit((tx) => tx.delete(t.users).where(eq(t.users.id, user.id)));
    const [merged] = await db.update(t.users).set({ telegramChatId: chat }).where(eq(t.users.id, existing.id)).returning();
    return merged;
  }
  const [u] = await db.update(t.users).set({ phone }).where(eq(t.users.id, user.id)).returning();
  return u;
}
