import { and, eq, like } from "drizzle-orm";
import { db, t } from "@/db";
import { createSession } from "@/lib/session";
import { seedDemo } from "@/db/demo-seed";
import { findGauntlet, seedGauntlet } from "@/db/gauntlet-seed";
import { JANAI_OPERATOR_NAME } from "@/db/demo-names";

/**
 * Opens the labelled demo business (?as=accountant for the demo accountant, ?as=gauntlet for the 6-mistake gauntlet,
 * ?as=janai for the demo JanAI Café operator on the gauntlet business).
 * Builds the demo data if it is missing.
 */
export async function GET(req: Request) {
  const as = new URL(req.url).searchParams.get("as");
  // Same host as the request (localhost in dev, the deployment's domain in production): the session cookie was set here.
  const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });
  if (as === "janai") {
    const g = (await findGauntlet()) ?? (await seedGauntlet(), await findGauntlet());
    const op = await db.query.users.findFirst({ where: and(eq(t.users.role, "janai_operator"), eq(t.users.name, JANAI_OPERATOR_NAME)) });
    await createSession(op!.id);
    return go(`/janai/${g!.id}`);
  }
  if (as === "gauntlet") {
    const g = (await findGauntlet()) ?? (await seedGauntlet(), await findGauntlet());
    await createSession(g!.ownerId!);
    return go(`/app`);
  }
  const asAcc = as === "accountant";
  let biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, "%Manjunath%")) });
  if (!biz) { await seedDemo(); biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, "%Manjunath%")) }); }
  if (asAcc) {
    const acc = await db.query.users.findFirst({ where: eq(t.users.referralCode, "DEMO01") });
    await createSession(acc!.id);
    return go(`/ca`);
  }
  await createSession(biz!.ownerId!);
  return go(`/app`);
}
