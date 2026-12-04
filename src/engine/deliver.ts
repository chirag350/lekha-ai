import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, t } from "@/db";
import type { Channel } from "@/db/schema";
import type { Inbound, Outbound } from "@/channels/types";
import { whatsapp, whatsappTyping } from "@/channels/whatsapp";
import { telegram, telegramTyping } from "@/channels/telegram";
import { env } from "@/lib/env";
import { whatsappOn } from "@/lib/links";
import { putFile } from "@/lib/storage";
import { saved } from "@/lib/progress";
import { textToSpeech, voiceEnabled } from "@/voice/sarvam";
import type { User } from "./ctx";

const adapters = { whatsapp, telegram } as const;

function channelReady(c: Channel, u: User) {
  if (c === "whatsapp") return Boolean(whatsappOn && env.WHATSAPP_TOKEN && u.phone);
  if (c === "telegram") return Boolean(env.TELEGRAM_BOT_TOKEN && u.telegramChatId);
  return true;
}

/**
 * Sends messages to a user on a channel. Every message is also kept in chat_messages (that's what the web chat shows).
 * If sending fails, it goes to the outbox; the scheduler retries and then switches to the user's other channel.
 */
export async function deliver(user: User, channel: Channel, msgs: Outbound[], opts: { voice?: boolean } = {}) {
  if (!msgs.length) return;
  if (opts.voice && voiceEnabled()) {
    const text = msgs.map((m) => ("text" in m ? m.text : "")).filter(Boolean).join("\n\n");
    if (text) {
      try {
        const audio = await textToSpeech(text, user.lang);
        const key = `voice/${user.id}/${nanoid(10)}.mp3`;
        await putFile(key, audio, "audio/mpeg");
        msgs = [...msgs, { type: "audio", filePath: key, mime: "audio/mpeg" }];
      } catch (e) { console.error("tts", e); }
    }
  }
  // One millisecond apart, so messages saved together keep their order in the web chat.
  const now = Date.now();
  saved(user.id, await db.insert(t.chatMessages).values(msgs.map((m, i) => ({ userId: user.id, channel, direction: "out" as const,
    body: m as unknown as Record<string, unknown>, createdAt: new Date(now + i) }))).returning());
  if (channel === "web") return;
  if (!channelReady(channel, user)) return;
  try {
    await adapters[channel].send({ phone: user.phone, telegramChatId: user.telegramChatId }, msgs);
  } catch (e) {
    console.error(`deliver ${channel}`, e);
    await db.insert(t.outbox).values({ userId: user.id, channel, payload: msgs as unknown as Record<string, unknown>[], attempts: 1, lastError: String(e).slice(0, 300) });
  }
}

/**
 * "typing…" on WhatsApp and Telegram while we work, so a slow bill read never looks like silence.
 * Telegram drops it after 5 s and WhatsApp after our next message, hence ping(). Best effort only.
 */
export function showTyping(inb: Inbound) {
  const send = inb.channel === "telegram" && env.TELEGRAM_BOT_TOKEN && inb.from.telegramChatId ? () => telegramTyping(inb.from.telegramChatId!)
    : inb.channel === "whatsapp" && whatsappOn && env.WHATSAPP_TOKEN ? () => whatsappTyping(inb.messageId) : null;
  const ping = () => { send?.().catch((e) => console.warn("typing", String(e).slice(0, 120))); };
  ping();
  const timer = send && inb.channel === "telegram" ? setInterval(ping, 4500) : null;
  const stop = () => { if (timer) clearInterval(timer); };
  if (timer) setTimeout(stop, 120_000).unref?.();
  return { ping, stop };
}

/** Sends to wherever the user last talked to us. Used by background jobs and the scheduler. */
export async function notify(userId: string, msgs: Outbound[]) {
  const user = await db.query.users.findFirst({ where: eq(t.users.id, userId) });
  if (!user) return;
  const channel: Channel = user.lastChannel ?? (user.phone && whatsappOn ? "whatsapp" : user.telegramChatId ? "telegram" : "web");
  await deliver(user, channel, msgs, { voice: user.voiceReplies === "always" });
}

export async function retryOutbox() {
  const pending = await db.query.outbox.findMany({ where: (o, { isNull, lt, and }) => and(isNull(o.deliveredAt), lt(o.attempts, 6)), limit: 50 });
  for (const o of pending) {
    const user = await db.query.users.findFirst({ where: eq(t.users.id, o.userId) });
    if (!user) continue;
    // After 3 failed tries, switch to the other channel if the user has one.
    let channel = o.channel;
    if (o.attempts >= 3) {
      if (o.channel === "whatsapp" && channelReady("telegram", user)) channel = "telegram";
      else if (o.channel === "telegram" && channelReady("whatsapp", user)) channel = "whatsapp";
    }
    try {
      if (channel !== "web") await adapters[channel].send({ phone: user.phone, telegramChatId: user.telegramChatId }, o.payload as unknown as Outbound[]);
      await db.update(t.outbox).set({ deliveredAt: new Date(), channel }).where(eq(t.outbox.id, o.id));
    } catch (e) {
      await db.update(t.outbox).set({ attempts: o.attempts + 1, lastError: String(e).slice(0, 300) }).where(eq(t.outbox.id, o.id));
    }
  }
}
