/** Registers the Telegram webhook for APP_URL (pnpm webhooks). Meta's WhatsApp webhook is set in the Meta app dashboard. */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret, APP_URL: app, WHATSAPP_VERIFY_TOKEN: verify } = process.env;
  if (token && secret && app) {
    const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: `${app}/api/webhooks/telegram`, secret_token: secret, allowed_updates: ["message", "callback_query"] }),
    });
    console.log("Telegram:", await r.text());
    await fetch(`https://api.telegram.org/bot${token}/setMyCommands`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ commands: [{ command: "menu", description: "Everything Lekha can do" }, { command: "cancel", description: "Stop the current question" }, { command: "web", description: "Open the web app" }] }),
    });
  } else console.log("Telegram: set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and APP_URL first.");
  console.log(`\nWhatsApp (Meta app → WhatsApp → Configuration):\n  Callback URL: ${app}/api/webhooks/whatsapp\n  Verify token: ${verify}\n  Subscribe to: messages`);
}
main();
