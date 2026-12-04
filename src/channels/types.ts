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

/** What Lekha is doing right now, shown in the web chat while it waits. */
export type Stage = "listening" | "understanding" | "reading" | "checking" | "making" | "rules" | "answering" | "notice" | "credit" | "searching";

export type InBody = { kind: string; text: string | null; buttonId: string | null; media: { id?: string; filename?: string; mime?: string } | null };
/** One saved message as the web chat receives it. */
export type ChatRow = { id: string; dir: "in" | "out"; body: Outbound | InBody; at: string };
/** One line of the web chat's reply stream. */
export type ChatEvent = { t: "stage"; stage: Stage } | { t: "rows"; rows: ChatRow[] } | { t: "done" };

export interface ChannelAdapter {
  send(to: { phone?: string | null; telegramChatId?: string | null }, msgs: Outbound[]): Promise<void>;
  fetchMedia(ref: MediaRef): Promise<{ bytes: Buffer; mime: string; filename?: string }>;
}
