import { and, eq, like } from "drizzle-orm";
import { db, t } from "@/db";
import { createSession } from "@/lib/session";
import { env } from "@/lib/env";
import { seedDemo } from "@/db/demo-seed";

/** Opens the labelled demo business (or the demo accountant with ?as=accountant). Builds the demo data if it is missing. */
export async function GET(req: Request) {
  const asAcc = new URL(req.url).searchParams.get("as") === "accountant";
  let biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, "%Manjunath%")) });
  if (!biz) { await seedDemo(); biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, "%Manjunath%")) }); }
  if (asAcc) {
    const acc = await db.query.users.findFirst({ where: eq(t.users.referralCode, "DEMO01") });
    await createSession(acc!.id);
    return Response.redirect(`${env.APP_URL}/ca`, 303);
  }
  await createSession(biz!.ownerId!);
  return Response.redirect(`${env.APP_URL}/app`, 303);
}
