/** Registers Telegram and Meta WhatsApp webhooks for APP_URL (pnpm webhooks [url]). */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const {
    TELEGRAM_BOT_TOKEN: tgToken,
    TELEGRAM_WEBHOOK_SECRET: tgSecret,
    WHATSAPP_TOKEN: waToken,
    WHATSAPP_APP_SECRET: waSecret,
    WHATSAPP_VERIFY_TOKEN: waVerify,
    WHATSAPP_GRAPH_VERSION: waVersion = "v23.0",
  } = process.env;
  const app = (process.argv[2] || process.env.APP_URL || "").replace(/\/$/, "");

  if (tgToken && tgSecret && app) {
    const r = await fetch(`https://api.telegram.org/bot${tgToken}/setWebhook`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url: `${app}/api/webhooks/telegram`,
        secret_token: tgSecret,
        allowed_updates: ["message", "callback_query"],
      }),
    });
    console.log("Telegram webhook:", await r.text());
    const cmds = await fetch(`https://api.telegram.org/bot${tgToken}/setMyCommands`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        commands: [
          { command: "menu", description: "Everything Lekha can do" },
          { command: "cancel", description: "Stop the current question" },
          { command: "web", description: "Open the web app" },
        ],
      }),
    });
    console.log("Telegram commands:", await cmds.text());
  } else {
    console.log("Telegram: set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and APP_URL first.");
  }

  if (waToken && waSecret && waVerify && app) {
    const graph = `https://graph.facebook.com/${waVersion}`;
    const dbgRes = await fetch(
      `${graph}/debug_token?input_token=${encodeURIComponent(waToken)}&access_token=${encodeURIComponent(waToken)}`,
    );
    const dbg = (await dbgRes.json()) as { data?: { app_id?: string }; error?: unknown };
    const appId = dbg.data?.app_id;
    if (!appId) {
      console.log("WhatsApp: could not resolve app_id from WHATSAPP_TOKEN:", JSON.stringify(dbg.error ?? dbg));
    } else {
      const form = new URLSearchParams({
        object: "whatsapp_business_account",
        callback_url: `${app}/api/webhooks/whatsapp`,
        verify_token: waVerify,
        fields: "messages",
        include_values: "true",
        access_token: `${appId}|${waSecret}`,
      });
      const subRes = await fetch(`${graph}/${appId}/subscriptions`, { method: "POST", body: form });
      console.log(`WhatsApp webhook (app ${appId}):`, subRes.status, await subRes.text());
    }
  } else {
    console.log(
      `\nWhatsApp (Meta app → WhatsApp → Configuration):\n  Callback URL: ${app}/api/webhooks/whatsapp\n  Set WHATSAPP_TOKEN, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN to auto-register.`,
    );
  }
}
main();
