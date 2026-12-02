import { env } from "@/lib/env";
import { parseUpdate } from "@/channels/telegram";
import { enqueueInbound } from "@/lib/jobs";

export async function POST(req: Request) {
  if (!env.TELEGRAM_WEBHOOK_SECRET || req.headers.get("x-telegram-bot-api-secret-token") !== env.TELEGRAM_WEBHOOK_SECRET)
    return new Response("Forbidden", { status: 403 });
  const inb = parseUpdate(await req.json());
  if (inb) await enqueueInbound(inb);
  return new Response("ok");
}
