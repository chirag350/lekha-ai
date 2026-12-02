import type { Channel } from "@/db/schema";

export type MediaRef = { channel: Channel; id: string; mime?: string; filename?: string };

/** One incoming message, the same shape from WhatsApp, Telegram and the web. */
export type Inbound = {
  channel: Channel;
  messageId: string;
  from: { phone?: string; telegramChatId?: string; webUserId?: string; name?: string };
  kind: "text" | "image" | "document" | "audio" | "button" | "contact";
  text?: string;
  buttonId?: string;
  media?: MediaRef;
  contactPhone?: string;
  /** Telegram /start payload or WhatsApp prefilled code (login_XXXX, ref_CODE). */
  startParam?: string;
};

export type Button = { id: string; title: string };
export type ListRow = { id: string; title: string; description?: string };

/** One outgoing message. Each channel renders these as well as it can. */
export type Outbound =
  | { type: "text"; text: string }
  | { type: "buttons"; text: string; buttons: Button[] }
  | { type: "list"; text: string; button: string; sections: { title: string; rows: ListRow[] }[] }
  | { type: "link"; text: string; url: string; label: string }
  | { type: "document"; filePath: string; filename: string; mime: string; caption?: string }
  | { type: "image"; filePath: string; mime: string; caption?: string }
  | { type: "audio"; filePath: string; mime: string }
  | { type: "card"; card: Record<string, unknown>; text: string; buttons: Button[] }
  /** Telegram only: ask the user to share their phone number to link accounts. */
  | { type: "contact_request"; text: string; label: string };

export interface ChannelAdapter {
  send(to: { phone?: string | null; telegramChatId?: string | null }, msgs: Outbound[]): Promise<void>;
  fetchMedia(ref: MediaRef): Promise<{ bytes: Buffer; mime: string; filename?: string }>;
}
