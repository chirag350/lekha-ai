import { sessionUser, createSession } from "@/lib/session";
import { db, t } from "@/db";
import { eq } from "drizzle-orm";
import { seedDemo } from "@/db/demo-seed";
import { seedGauntlet } from "@/db/gauntlet-seed";
import { GAUNTLET_NAME } from "@/db/demo-names";

export async function POST() {
  const user = await sessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const biz = await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, user.id) });
  const isDemoAcc = user.referralCode === "DEMO01";
  if (!biz?.isDemo && !isDemoAcc) return new Response("Forbidden", { status: 403 });
  if (biz?.name === GAUNTLET_NAME) {
    const g = await seedGauntlet();
    await createSession(g.ownerId);
    return Response.json({ ok: true });
  }
  const ids = await seedDemo();
  await createSession(isDemoAcc ? ids.accountantId : ids.mainOwnerId);
  return Response.json({ ok: true });
}
