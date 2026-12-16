import { env } from "./env";

/** WhatsApp backend is live when Meta credentials are present (5-user sandbox or verified number), unless disabled via WHATSAPP_ENABLED=off. */
export const whatsappOn =
  env.WHATSAPP_ENABLED !== "off" &&
  (env.WHATSAPP_ENABLED === "on" || Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID));

/** Public WhatsApp UI (hero CTA, QR codes, login button, WhatsAppWhy visibility) stays off until WHATSAPP_PUBLIC=on. */
export const whatsappPublic = whatsappOn && env.WHATSAPP_PUBLIC === "on";

/** wa.me link to Lekha's own WhatsApp number with `text` typed in, or null while WhatsApp is not public. */
export const waStart = (text: string) =>
  whatsappPublic && env.WHATSAPP_DISPLAY_NUMBER ? `https://wa.me/${env.WHATSAPP_DISPLAY_NUMBER}?text=${encodeURIComponent(text)}` : null;

/** t.me link to Lekha's Telegram bot, with an optional /start payload. */
export const tgStart = (param?: string) =>
  env.TELEGRAM_BOT_USERNAME ? `https://t.me/${env.TELEGRAM_BOT_USERNAME}${param ? `?start=${param}` : ""}` : null;

export function channelLinks(text = "Hi") {
  return { whatsapp: waStart(text), telegram: tgStart() };
}
