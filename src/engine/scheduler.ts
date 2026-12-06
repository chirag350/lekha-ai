import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { retryOutbox } from "./deliver";
import { fileDueApprovals, dueTick } from "./flows/returns";
import { chargeMonth } from "./flows/account";
import { ewayTick } from "./flows/eway";
import { imsTick, rule37Tick } from "./flows/credit";
import { noticeTick } from "./flows/notices";
import { currentPeriod } from "@/gst/period";
import { lyzrSweepUploads } from "@/agents/lyzr";
import { complianceTick } from "@/compliance/tasks";
import { inboxTick } from "@/compliance/inbox";

/**
 * Every scheduled job, run every 5 minutes by /api/cron/tick. Each job is idempotent (alerts record the stage they
 * sent) and isolated: one failing job never stops the others.
 */
export async function runScheduler() {
  const out: Record<string, unknown> = {};
  const jobs: [string, () => Promise<unknown>][] = [
    ["outbox", retryOutbox],
    ["filings", fileDueApprovals],
    ["eway", () => ewayTick()],
    ["ims", () => imsTick()],
    ["rule37", () => rule37Tick()],
    ["notices", () => noticeTick()],
    ["dues", () => dueTick()],
    ["compliance", () => complianceTick()],
    // Last: it reads mail until its time budget is used.
    ["inbox", () => inboxTick(30_000)],
    // Bill photos uploaded to Lyzr are deleted seconds after reading; this catches any a stopped process left behind.
    ["lyzr_uploads", () => lyzrSweepUploads()],
    ["plans", async () => {
      const period = currentPeriod();
      for (const b of await db.query.businesses.findMany({ where: eq(t.businesses.plan, "plus") })) await chargeMonth(b.id, period);
    }],
  ];
  for (const [name, job] of jobs) {
    try { out[name] = (await job()) ?? "ok"; } catch (e) { console.error(`scheduler ${name}`, e); out[name] = "error"; }
  }
  return out;
}
