import { env } from "@/lib/env";
import { parseWebhook, verifySignature } from "@/channels/whatsapp";
import { enqueueInbound } from "@/lib/jobs";
import { whatsappOn } from "@/lib/links";

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get("hub.mode") === "subscribe" && env.WHATSAPP_VERIFY_TOKEN && u.searchParams.get("hub.verify_token") === env.WHATSAPP_VERIFY_TOKEN)
    return new Response(u.searchParams.get("hub.challenge") ?? "", { status: 200 });
  return new Response("Forbidden", { status: 403 });
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"))) return new Response("Bad signature", { status: 401 });
  // WhatsApp is switched off (docs/judge-access.md): say "ok" so Meta stops retrying, and do nothing.
  if (!whatsappOn) return new Response("ok");
  for (const inb of parseWebhook(JSON.parse(raw))) await enqueueInbound(inb);
  return new Response("ok");
}
