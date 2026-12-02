"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { sessionUser } from "@/lib/session";
import { setPortalFailures } from "@/portal";
import { runScheduler } from "@/engine/scheduler";
import { audit } from "@/engine/ctx";
import { JANAI_OPERATOR_NAME } from "@/db/demo-names";

/** Demo controls are for demo sessions only (or everyone when DEMO_CONTROLS=on), never for real businesses. */
export async function demoControlsAllowed() {
  if (env.DEMO_CONTROLS === "on") return true;
  const u = await sessionUser();
  if (!u) return false;
  if (u.referralCode === "DEMO01" || (u.role === "janai_operator" && u.name === JANAI_OPERATOR_NAME)) return true;
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, u.id) });
  return !!biz?.isDemo;
}

export async function armPortalFailure(n: number) {
  if (!(await demoControlsAllowed())) return { error: "forbidden" as const };
  const v = await setPortalFailures(n);
  await audit(null, (await sessionUser())?.id ?? null, "demo.portal_failure_armed", { count: v });
  revalidatePath("/mock-portal");
  return { ok: true as const, armed: v };
}

export async function runSchedulerNow() {
  if (!(await demoControlsAllowed())) return { error: "forbidden" as const };
  const out = await runScheduler();
  revalidatePath("/mock-portal");
  revalidatePath("/app", "layout");
  return { ok: true as const, out };
}
