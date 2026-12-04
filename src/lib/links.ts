import { env } from "./env";

/** WhatsApp bot is off unless WHATSAPP_ENABLED=on (see docs/judge-access.md). */
export const whatsappOn = env.WHATSAPP_ENABLED === "on";

/** wa.me link to Lekha's own WhatsApp number with `text` typed in, or null while WhatsApp is off. */
export const waStart = (text: string) =>
  whatsappOn && env.WHATSAPP_DISPLAY_NUMBER ? `https://wa.me/${env.WHATSAPP_DISPLAY_NUMBER}?text=${encodeURIComponent(text)}` : null;

/** t.me link to Lekha's Telegram bot, with an optional /start payload. */
export const tgStart = (param?: string) =>
  env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}${param ? `?start=${param}` : ""}` : null;

export function channelLinks(text = "Hi") {
  return { whatsapp: waStart(text), telegram: tgStart() };
}
