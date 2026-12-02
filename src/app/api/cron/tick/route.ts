import { env } from "@/lib/env";
import { verifyQstash } from "@/lib/jobs";
import { runScheduler } from "@/engine/scheduler";

export const maxDuration = 60;

/** The scheduler, every 5 minutes (QStash schedule from `pnpm cron:schedule`; Vercel Cron once a day as a backup). */
async function allowed(req: Request, body: string) {
  if (env.CRON_SECRET && req.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`) return true;
  return req.headers.has("upstash-signature") && (await verifyQstash(req, body));
}

export async function GET(req: Request) {
  if (!(await allowed(req, ""))) return new Response("Forbidden", { status: 403 });
  return Response.json({ ok: true, ...(await runScheduler()) });
}

export async function POST(req: Request) {
  const body = await req.text();
  if (!(await allowed(req, body))) return new Response("Forbidden", { status: 403 });
  return Response.json({ ok: true, ...(await runScheduler()) });
}
