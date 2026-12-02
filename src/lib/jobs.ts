import { after } from "next/server";
import { Client, Receiver } from "@upstash/qstash";
import { env } from "./env";
import type { Inbound } from "@/channels/types";

/**
 * Hands an inbound message to the engine without making the webhook wait.
 * With QStash configured, the job is queued and retried on failure; otherwise it runs right after the response.
 */
export async function enqueueInbound(inb: Inbound) {
  if (env.QSTASH_TOKEN) {
    const client = new Client({ token: env.QSTASH_TOKEN });
    await client.publishJSON({ url: `${env.APP_URL}/api/jobs/inbound`, body: inb, retries: 3 });
    return;
  }
  after(async () => {
    const { handleInbound } = await import("@/engine");
    await handleInbound(inb).catch((e) => console.error("job", e));
  });
}

export async function verifyQstash(req: Request, body: string) {
  if (!env.QSTASH_CURRENT_SIGNING_KEY || !env.QSTASH_NEXT_SIGNING_KEY) return false;
  const r = new Receiver({ currentSigningKey: env.QSTASH_CURRENT_SIGNING_KEY, nextSigningKey: env.QSTASH_NEXT_SIGNING_KEY });
  try {
    return await r.verify({ signature: req.headers.get("upstash-signature") ?? "", body, url: `${env.APP_URL}${new URL(req.url).pathname}` });
  } catch { return false; }
}
