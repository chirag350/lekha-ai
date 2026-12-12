import { and, eq, like, lte } from "drizzle-orm";
import { db, t } from "@/db";
import { createSession } from "@/lib/session";
import { seedDemo } from "@/db/demo-seed";
import { findGauntlet, seedGauntlet } from "@/db/gauntlet-seed";
import { CANTEEN_NAME, HARDWARE_NAME, JANAI_OPERATOR_NAME } from "@/db/demo-names";

/**
 * Opens a labelled demo business:
 * - default (/demo) & ?as=owner (plus silent redirect from ?as=gauntlet): Vijaya Precision Works (machine shop, 6-mistake gauntlet)
 * - ?as=canteen: Annapoorna Canteen & Mess (food business, annual FoSCoS fee & perpetual licence compliance)
 * - ?as=janai: JanAI Café operator on Vijaya Precision Works
 * - ?as=hardware: Manjunath Hardware (legacy hardware & trading regression fixture)
 */
/** Keep the demo's live 8-hour consignment window fresh if it expired between sessions. */
async function keepGauntletFresh(businessId: string) {
  const now = new Date();
  await db.update(t.ewayBills)
    .set({ validUntil: new Date(now.getTime() + 5 * 3600_000) })
    .where(and(eq(t.ewayBills.businessId, businessId), eq(t.ewayBills.status, "generated"), lte(t.ewayBills.validUntil, now)));
}

let seedingGauntlet: Promise<unknown> | null = null;
let seedingDemo: Promise<unknown> | null = null;

async function ensureGauntlet() {
  const existing = await findGauntlet();
  if (existing) return existing;
  seedingGauntlet ??= seedGauntlet().finally(() => { seedingGauntlet = null; });
  await seedingGauntlet;
  return (await findGauntlet())!;
}

async function ensureDemo() {
  seedingDemo ??= seedDemo().finally(() => { seedingDemo = null; });
  await seedingDemo;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const as = url.searchParams.get("as");
  const go = (path: string, status = 303) => new Response(null, { status, headers: { Location: path } });

  if (as === "gauntlet") {
    return go("/demo?as=owner", 307);
  }
  if (as === "janai") {
    const g = await ensureGauntlet();
    await keepGauntletFresh(g.id);
    const op = await db.query.users.findFirst({ where: and(eq(t.users.role, "janai_operator"), eq(t.users.name, JANAI_OPERATOR_NAME)) });
    await createSession(op!.id);
    return go(`/janai/${g.id}`);
  }
  if (as === "canteen") {
    let canteen = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), eq(t.businesses.name, CANTEEN_NAME)) });
    if (!canteen) { await ensureDemo(); canteen = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), eq(t.businesses.name, CANTEEN_NAME)) }); }
    if (canteen?.ownerId) {
      await createSession(canteen.ownerId);
      return go(`/app/compliance`);
    }
  }
  if (as === "hardware") {
    let biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, `%${HARDWARE_NAME.replace("Demo: ", "")}%`)) });
    if (!biz) { await ensureDemo(); biz = await db.query.businesses.findFirst({ where: and(eq(t.businesses.isDemo, true), like(t.businesses.name, `%${HARDWARE_NAME.replace("Demo: ", "")}%`)) }); }
    await createSession(biz!.ownerId!);
    return go(`/app`);
  }
  const g = await ensureGauntlet();
  await keepGauntletFresh(g.id);
  await createSession(g.ownerId!);
  return go(`/app`);
}
