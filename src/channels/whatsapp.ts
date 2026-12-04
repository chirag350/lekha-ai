import crypto from "node:crypto";
import { env } from "@/lib/env";
import { getFile } from "@/lib/storage";
import type { ChannelAdapter, Inbound, MediaRef, Outbound } from "./types";

const graph = () => `https://graph.facebook.com/${env.WHATSAPP_GRAPH_VERSION}`;
const auth = () => ({ authorization: `Bearer ${env.WHATSAPP_TOKEN}` });
const cut = (s: string, n: number) => ([...s].length > n ? [...s].slice(0, n - 1).join("") + "…" : s);

export function verifySignature(raw: string, header: string | null): boolean {
  if (!env.WHATSAPP_APP_SECRET) return process.env.NODE_ENV !== "production";
  if (!header?.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", env.WHATSAPP_APP_SECRET).update(raw).digest("hex");
  const a = Buffer.from(header.slice(7)), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

type WaMsg = {
  id: string; from: string; type: string;
  text?: { body: string };
  image?: { id: string; mime_type: string; caption?: string };
  document?: { id: string; mime_type: string; filename?: string; caption?: string };
  audio?: { id: string; mime_type: string; voice?: boolean };
  interactive?: { type: string; button_reply?: { id: string }; list_reply?: { id: string } };
  button?: { payload: string; text: string };
};

export function parseWebhook(body: unknown): Inbound[] {
  const out: Inbound[] = [];
  const entries = (body as { entry?: { changes?: { value?: { messages?: WaMsg[]; contacts?: { profile?: { name?: string } }[] } }[] }[] }).entry ?? [];
  for (const e of entries) for (const c of e.changes ?? []) {
    const name = c.value?.contacts?.[0]?.profile?.name;
    for (const m of c.value?.messages ?? []) {
      const base = { channel: "whatsapp" as const, messageId: m.id, from: { phone: m.from, name } };
      if (m.type === "text" && m.text) {
        const body = m.text.body.trim();
        const login = body.match(/^LOGIN\s+(\d{4,6})$/i);
        const ref = body.match(/^(?:START|JOIN)\s+([A-Z0-9]{4,12})$/i);
        const acc = body.match(/^ACCOUNTANT\s+([A-Za-z0-9_-]{6,})$/i);
        out.push({ ...base, kind: "text", text: body,
          startParam: login ? `login_${login[1]}` : ref ? `ref_${ref[1].toUpperCase()}` : acc ? `acc_${acc[1]}` : undefined });
      } else if (m.type === "image" && m.image)
        out.push({ ...base, kind: "image", text: m.image.caption, media: { channel: "whatsapp", id: m.image.id, mime: m.image.mime_type } });
      else if (m.type === "document" && m.document)
        out.push({ ...base, kind: "document", text: m.document.caption,
          media: { channel: "whatsapp", id: m.document.id, mime: m.document.mime_type, filename: m.document.filename } });
      else if (m.type === "audio" && m.audio)
        out.push({ ...base, kind: "audio", media: { channel: "whatsapp", id: m.audio.id, mime: m.audio.mime_type } });
      else if (m.type === "interactive" && m.interactive)
        out.push({ ...base, kind: "button", buttonId: m.interactive.button_reply?.id ?? m.interactive.list_reply?.id });
      else if (m.type === "button" && m.button)
        out.push({ ...base, kind: "button", buttonId: m.button.payload, text: m.button.text });
    }
  }
  return out;
}

async function post(payload: Record<string, unknown>) {
  const res = await fetch(`${graph()}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST", headers: { ...auth(), "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", ...payload }),
  });
  if (!res.ok) throw new Error(`WhatsApp ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Marks the person's message read and shows "typing…" (up to 25 s, or until we reply). */
export async function whatsappTyping(messageId: string) {
  const res = await fetch(`${graph()}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST", headers: { ...auth(), "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: messageId, typing_indicator: { type: "text" } }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`WhatsApp typing ${res.status}`);
}

async function uploadMedia(filePath: string, mime: string, filename: string): Promise<string> {
  const bytes = await getFile(filePath);
  const form = new FormData();
  form.append("messaging_product", "whatsapp");
  form.append("type", mime);
  form.append("file", new Blob([new Uint8Array(bytes)], { type: mime }), filename);
  const res = await fetch(`${graph()}/${env.WHATSAPP_PHONE_NUMBER_ID}/media`, { method: "POST", headers: auth(), body: form });
  if (!res.ok) throw new Error(`WhatsApp media ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return ((await res.json()) as { id: string }).id;
}

function render(m: Outbound): Promise<Record<string, unknown>> | Record<string, unknown> {
  switch (m.type) {
    case "text": return { type: "text", text: { body: cut(m.text, 4096), preview_url: true } };
    case "card":
    case "buttons": return {
      type: "interactive",
      interactive: { type: "button", body: { text: cut(m.text, 1024) },
        action: { buttons: m.buttons.slice(0, 3).map((b) => ({ type: "reply", reply: { id: b.id, title: cut(b.title, 20) } })) } },
    };
    case "list": return {
      type: "interactive",
      interactive: { type: "list", body: { text: cut(m.text, 1024) },
        action: { button: cut(m.button, 20), sections: m.sections.map((s) => ({ title: cut(s.title, 24),
          rows: s.rows.map((r) => ({ id: r.id, title: cut(r.title, 24), ...(r.description ? { description: cut(r.description, 72) } : {}) })) })) } },
    };
    case "link": return {
      type: "interactive",
      interactive: { type: "cta_url", body: { text: cut(m.text, 1024) }, action: { name: "cta_url", parameters: { display_text: cut(m.label, 20), url: m.url } } },
    };
    case "document": return uploadMedia(m.filePath, m.mime, m.filename).then((id) => ({ type: "document", document: { id, filename: m.filename, caption: m.caption } }));
    case "image": return uploadMedia(m.filePath, m.mime, "image").then((id) => ({ type: "image", image: { id, caption: m.caption } }));
    case "audio": return uploadMedia(m.filePath, m.mime, "voice.mp3").then((id) => ({ type: "audio", audio: { id } }));
    case "contact_request": return { type: "text", text: { body: m.text } };
  }
}

export const whatsapp: ChannelAdapter = {
  async send(to, msgs) {
    if (!to.phone) throw new Error("No phone for WhatsApp");
    for (const m of msgs) await post({ to: to.phone, ...(await render(m)) });
  },
  async fetchMedia(ref: MediaRef) {
    const meta = await fetch(`${graph()}/${ref.id}`, { headers: auth() });
    if (!meta.ok) throw new Error(`WhatsApp media meta ${meta.status}`);
    const { url, mime_type } = (await meta.json()) as { url: string; mime_type: string };
    const file = await fetch(url, { headers: auth() });
    if (!file.ok) throw new Error(`WhatsApp media download ${file.status}`);
    return { bytes: Buffer.from(await file.arrayBuffer()), mime: mime_type ?? ref.mime ?? "application/octet-stream", filename: ref.filename };
  },
};

export const waLink = (text: string, phone?: string) =>
  `https://wa.me/${phone ?? ""}?text=${encodeURIComponent(text)}`;
