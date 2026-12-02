import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { verifyQstash } from "@/lib/jobs";
import { retryOutbox } from "@/engine/deliver";
import { fileDueApprovals } from "@/engine/flows/returns";
import { chargeMonth } from "@/engine/flows/account";
import { ewayTick } from "@/engine/flows/eway";
import { imsTick, rule37Tick } from "@/engine/flows/credit";
import { noticeTick } from "@/engine/flows/notices";
import { currentPeriod } from "@/gst/period";

export const maxDuration = 60;

/**
 * The scheduler, every 5 minutes (QStash schedule from `pnpm cron:schedule`; Vercel Cron once a day as a backup).
 * Every job is idempotent: each alert records the stage it sent, so running twice never sends twice.
 */
async function tick() {
  const out: Record<string, unknown> = {};
  const jobs: [string, () => Promise<unknown>][] = [
    ["outbox", retryOutbox],
    ["filings", fileDueApprovals],
    ["eway", () => ewayTick()],
    ["ims", () => imsTick()],
    ["rule37", () => rule37Tick()],
    ["notices", () => noticeTick()],
    ["plans", async () => {
      const period = currentPeriod();
      for (const b of await db.query.businesses.findMany({ where: eq(t.businesses.plan, "plus") })) await chargeMonth(b.id, period);
    }],
  ];
  for (const [name, job] of jobs) {
    try { out[name] = (await job()) ?? "ok"; } catch (e) { console.error(`cron ${name}`, e); out[name] = "error"; }
  }
  return Response.json({ ok: true, ...out });
}

async function allowed(req: Request, body: string) {
  if (env.CRON_SECRET && req.headers.get("authorization") === `Bearer ${env.CRON_SECRET}`) return true;
  return req.headers.has("upstash-signature") && (await verifyQstash(req, body));
}

export async function GET(req: Request) {
  if (!(await allowed(req, ""))) return new Response("Forbidden", { status: 403 });
  return tick();
}

export async function POST(req: Request) {
  const body = await req.text();
  if (!(await allowed(req, body))) return new Response("Forbidden", { status: 403 });
  return tick();
}
