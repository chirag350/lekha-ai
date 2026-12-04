import { Api, InputFile } from "grammy";
import { env } from "@/lib/env";
import { getFile } from "@/lib/storage";
import type { ChannelAdapter, Inbound, MediaRef, Outbound } from "./types";

let api: Api | null = null;
const tg = () => (api ??= new Api(env.TELEGRAM_BOT_TOKEN!));

/** Telegram "Markdown" uses single * for bold and _ for italic, like WhatsApp. */
const md = (s: string) => s.replace(/\[/g, "(").replace(/\]/g, ")");

type TgMessage = {
  message_id: number; chat: { id: number }; from?: { first_name?: string };
  text?: string; caption?: string;
  photo?: { file_id: string }[]; document?: { file_id: string; mime_type?: string; file_name?: string };
  voice?: { file_id: string; mime_type?: string }; audio?: { file_id: string; mime_type?: string };
  contact?: { phone_number: string };
};
type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: { id: string; data?: string; message?: TgMessage; from: { first_name?: string } } };

export function parseUpdate(u: TgUpdate): Inbound | null {
  if (u.callback_query) {
    const q = u.callback_query;
    tg().answerCallbackQuery(q.id).catch(() => {});
    if (!q.message) return null;
    return { channel: "telegram", messageId: `tg-cb-${q.id}`, from: { telegramChatId: String(q.message.chat.id), name: q.from.first_name },
      kind: "button", buttonId: q.data };
  }
  const m = u.message;
  if (!m) return null;
  const base = { channel: "telegram" as const, messageId: `tg-${m.chat.id}-${m.message_id}`,
    from: { telegramChatId: String(m.chat.id), name: m.from?.first_name } };
  if (m.contact) return { ...base, kind: "contact", contactPhone: m.contact.phone_number.replace(/\D/g, "") };
  if (m.photo?.length) return { ...base, kind: "image", text: m.caption, media: { channel: "telegram", id: m.photo[m.photo.length - 1].file_id, mime: "image/jpeg" } };
  if (m.document) return { ...base, kind: "document", text: m.caption,
    media: { channel: "telegram", id: m.document.file_id, mime: m.document.mime_type, filename: m.document.file_name } };
  if (m.voice || m.audio) { const a = (m.voice ?? m.audio)!;
    return { ...base, kind: "audio", media: { channel: "telegram", id: a.file_id, mime: a.mime_type ?? "audio/ogg" } }; }
  if (m.text) {
    const start = m.text.match(/^\/start(?:\s+(\S+))?/);
    if (start) return { ...base, kind: "text", text: "hi", startParam: start[1] };
    return { ...base, kind: "text", text: m.text.replace(/^\//, "") };
  }
  return null;
}

const keyboard = (buttons: { id: string; title: string }[]) =>
  ({ inline_keyboard: buttons.map((b) => [{ text: b.title, callback_data: b.id.slice(0, 64) }]) });

async function sendOne(chatId: string, m: Outbound) {
  const opts = { parse_mode: "Markdown" as const };
  switch (m.type) {
    case "text": return tg().sendMessage(chatId, md(m.text), opts);
    case "card":
    case "buttons": return tg().sendMessage(chatId, md(m.text), { ...opts, reply_markup: keyboard(m.buttons) });
    case "list": return tg().sendMessage(chatId, md(m.text), { ...opts, reply_markup: keyboard(m.sections.flatMap((s) => s.rows)) });
    case "link": return tg().sendMessage(chatId, md(m.text), { ...opts, reply_markup: { inline_keyboard: [[{ text: m.label, url: m.url }]] } });
    case "document": return tg().sendDocument(chatId, new InputFile(await getFile(m.filePath), m.filename), { caption: m.caption });
    case "image": return tg().sendPhoto(chatId, new InputFile(await getFile(m.filePath)), { caption: m.caption });
    case "audio": return tg().sendVoice(chatId, new InputFile(await getFile(m.filePath), "voice.mp3"));
    case "contact_request": return tg().sendMessage(chatId, m.text, { reply_markup: {
      keyboard: [[{ text: m.label, request_contact: true }]], one_time_keyboard: true, resize_keyboard: true } });
  }
}

export async function telegramTyping(chatId: string) {
  await tg().sendChatAction(chatId, "typing");
}

export const telegram: ChannelAdapter = {
  async send(to, msgs) {
    if (!to.telegramChatId) throw new Error("No Telegram chat");
    for (const m of msgs) {
      try { await sendOne(to.telegramChatId, m); }
      catch (e) {
        // Markdown can fail on odd characters; retry as plain text.
        if (String(e).includes("parse") && "text" in m) await tg().sendMessage(to.telegramChatId, m.text);
        else throw e;
      }
    }
  },
  async fetchMedia(ref: MediaRef) {
    const f = await tg().getFile(ref.id);
    const res = await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${f.file_path}`);
    if (!res.ok) throw new Error(`Telegram file ${res.status}`);
    return { bytes: Buffer.from(await res.arrayBuffer()), mime: ref.mime ?? "application/octet-stream", filename: ref.filename };
  },
};
