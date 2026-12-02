import { verifyQstash } from "@/lib/jobs";
import { handleInbound } from "@/engine";
import type { Inbound } from "@/channels/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.text();
  if (!(await verifyQstash(req, body))) return new Response("Forbidden", { status: 403 });
  await handleInbound(JSON.parse(body) as Inbound);
  return new Response("ok");
}
