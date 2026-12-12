import { and, eq, inArray, isNotNull, lt, lte, notInArray, or, sql } from "drizzle-orm";
import { db, t } from "@/db";
import { env } from "@/lib/env";
import { addDays, todayIST } from "@/gst/period";
import { notify } from "@/engine/deliver";
import { dmy, tr } from "@/engine/i18n";
import { CUSTOM, LIB, MAIL, plan, RENEW, DONE_BY_RETURN } from "./library";
import { taskTitle } from "./text";
import { reminderStage } from "./reminders";

type Business = typeof t.businesses.$inferSelect;

/** How far ahead tasks are made, and how far back (so a recent miss still shows as overdue). */
export const AHEAD_DAYS = 400;
export const BACK_DAYS = 60;
/** How far back a brand-new task may be dated when it is first added. */
const NEW_BACK_DAYS = 7;

/**
 * Makes the business's task list match its profile and licences. Idempotent: run on every profile change,
 * licence change and scheduler tick. Done tasks are never touched; open tasks that no longer apply are removed.
 */
export async function syncTasks(biz: Business, today = todayIST()) {
  const from = addDays(today, -BACK_DAYS), to = addDays(today, AHEAD_DAYS);
  const want: { code: string; periodKey: string; dueDate: string }[] = [];
  if (biz.complianceProfile) {
    for (const e of plan({ p: biz.complianceProfile, state: biz.stateCode, freq: biz.filingFrequency }, from, to)) {
      for (const d of e.dues) want.push({ code: e.item.code, periodKey: d.key, dueDate: d.due });
    }
  }
  for (const l of await db.query.licences.findMany({ where: and(eq(t.licences.businessId, biz.id), isNotNull(t.licences.validUntil)) })) {
    want.push({ code: RENEW(l.kind), periodKey: `LIC:${l.id}`, dueDate: l.validUntil! });
  }
  // Lekha starts watching from the day the list is made: library dates more than a week in the past are not added
  // (a new list would otherwise open with months of "late" items the owner most likely already did). Tasks that
  // already exist keep their status, so real misses stay on the list. Licence renewals are always added.
  const since = addDays(today, -NEW_BACK_DAYS);
  const add = want.filter((w) => w.dueDate >= since || w.periodKey.startsWith("LIC:"));
  if (add.length) {
    for (let i = 0; i < add.length; i += 200) {
      await db.insert(t.complianceTasks).values(add.slice(i, i + 200).map((w) => ({ ...w, businessId: biz.id })))
        .onConflictDoUpdate({ target: [t.complianceTasks.businessId, t.complianceTasks.code, t.complianceTasks.periodKey],
          set: { dueDate: sql`excluded.due_date` }, setWhere: sql`${t.complianceTasks.status} = 'open'` });
    }
  }
  // Open library / renewal tasks that no longer apply (profile changed, licence removed) go away; MAIL and CUSTOM stay.
  const keep = new Set(want.map((w) => `${w.code}|${w.periodKey}`));
  const open = await db.query.complianceTasks.findMany({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.status, "open"), notInArray(t.complianceTasks.code, [MAIL, CUSTOM])) });
  const stale = open.filter((o) => !keep.has(`${o.code}|${o.periodKey}`) && o.dueDate >= from).map((o) => o.id);
  if (stale.length) await db.delete(t.complianceTasks).where(inArray(t.complianceTasks.id, stale));

  // GST returns filed in Lekha close their tasks.
  const filed = await db.query.gstReturns.findMany({ where: and(eq(t.gstReturns.businessId, biz.id), or(eq(t.gstReturns.status, "filed"), isNotNull(t.gstReturns.gstr1FiledAt))) });
  for (const r of filed) {
    const codes = r.status === "filed" ? [...DONE_BY_RETURN] : ["GST_GSTR1"];
    await db.update(t.complianceTasks).set({ status: "done", doneVia: "lekha", doneAt: r.filedAt ?? r.gstr1FiledAt ?? new Date() })
      .where(and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.periodKey, r.period), inArray(t.complianceTasks.code, codes), eq(t.complianceTasks.status, "open")));
  }
}

export type TaskRow = typeof t.complianceTasks.$inferSelect;

const ORDER = { d7: 1, d1: 2, overdue: 3 } as const;

/** Rebuilds tasks only when the horizon is missing (1-row check for page loads and cron ticks). */
export async function ensureTasksSynced(biz: Business, today = todayIST()) {
  if (!biz.complianceProfile) return;
  const far = await db.query.complianceTasks.findFirst({
    where: and(eq(t.complianceTasks.businessId, biz.id), sql`${t.complianceTasks.dueDate} >= ${addDays(today, AHEAD_DAYS - 40)}`),
    columns: { id: true },
  });
  if (!far) await syncTasks(biz, today);
}

/** Marks matching GST compliance tasks done when a return or GSTR-1 is filed in Lekha. */
export async function closeReturnTasks(businessId: string, period: string, fullReturn: boolean, at: Date) {
  const codes = fullReturn ? [...DONE_BY_RETURN] : ["GST_GSTR1"];
  await db.update(t.complianceTasks)
    .set({ status: "done", doneVia: "lekha", doneAt: at })
    .where(and(eq(t.complianceTasks.businessId, businessId), eq(t.complianceTasks.periodKey, period), inArray(t.complianceTasks.code, codes), eq(t.complianceTasks.status, "open")));
}

/** Every 5 minutes: keep task lists current and send one reminder message per business for what is coming up. */
export async function complianceTick(now = new Date()) {
  const today = todayIST(now);
  const all = await db.query.businesses.findMany({ where: or(isNotNull(t.businesses.complianceProfile), sql`exists (select 1 from licences l where l.business_id = ${t.businesses.id})`) });
  let reminded = 0;
  for (const biz of all) {
    // Lists are rebuilt once a day per business (cheap check: is there a task as far ahead as it should be?).
    await ensureTasksSynced(biz, today);
    const due = await db.query.complianceTasks.findMany({ where: and(eq(t.complianceTasks.businessId, biz.id), eq(t.complianceTasks.status, "open"),
      lte(t.complianceTasks.dueDate, addDays(today, 7)), sql`${t.complianceTasks.dueDate} >= ${addDays(today, -3)}`) });
    const send = due.flatMap((task) => {
      const st = reminderStage(task.dueDate, today);
      if (!st) return [];
      const prev = task.alertStage as keyof typeof ORDER | null;
      return !prev || ORDER[st] > ORDER[prev] ? [{ task, st }] : [];
    });
    if (!send.length || !biz.ownerId || biz.remindersPaused) continue;
    // Demo businesses never message anyone.
    if (!biz.isDemo) {
      const owner = await db.query.users.findFirst({ where: eq(t.users.id, biz.ownerId) });
      if (owner) {
        const lines = send.sort((a, b) => a.task.dueDate.localeCompare(b.task.dueDate)).map(({ task, st }) =>
          `• ${taskTitle(owner.lang, task.code, task.title)} — ${tr(owner.lang, st === "overdue" ? "cmp_overdue" : "cmp_due_on", { date: dmy(task.dueDate) })}`);
        await notify(owner.id, [{ type: "link", text: [tr(owner.lang, "cmp_reminder", { business: biz.name }), "", ...lines].join("\n"),
          url: `${env.APP_URL}/app/compliance`, label: tr(owner.lang, "cmp_open") }]);
      }
    }
    for (const { task, st } of send) await db.update(t.complianceTasks).set({ alertStage: st }).where(eq(t.complianceTasks.id, task.id));
    reminded += send.length;
  }
  return { businesses: all.length, reminded };
}

/** The owner's list: open tasks up to `days` ahead (and anything overdue), soonest first. */
export async function upcoming(businessId: string, days = 45, today = todayIST()) {
  return db.query.complianceTasks.findMany({
    where: and(eq(t.complianceTasks.businessId, businessId), eq(t.complianceTasks.status, "open"), lte(t.complianceTasks.dueDate, addDays(today, days))),
    orderBy: (x, { asc }) => [asc(x.dueDate)],
  });
}

export async function counts(businessId: string, today = todayIST()) {
  const [r] = await db.select({
    overdue: sql<number>`count(*) filter (where ${t.complianceTasks.dueDate} < ${today})::int`,
    week: sql<number>`count(*) filter (where ${t.complianceTasks.dueDate} >= ${today} and ${t.complianceTasks.dueDate} <= ${addDays(today, 7)})::int`,
    month: sql<number>`count(*) filter (where ${t.complianceTasks.dueDate} >= ${today} and ${t.complianceTasks.dueDate} <= ${addDays(today, 30)})::int`,
  }).from(t.complianceTasks).where(and(eq(t.complianceTasks.businessId, businessId), eq(t.complianceTasks.status, "open")));
  return r ?? { overdue: 0, week: 0, month: 0 };
}

/** Overdue open tasks per business, for the accountant's client list. */
export async function overdueByBusiness(ids: string[], today = todayIST()) {
  if (!ids.length) return new Map<string, number>();
  const rows = await db.select({ b: t.complianceTasks.businessId, n: sql<number>`count(*)::int` }).from(t.complianceTasks)
    .where(and(inArray(t.complianceTasks.businessId, ids), eq(t.complianceTasks.status, "open"), lt(t.complianceTasks.dueDate, today)))
    .groupBy(t.complianceTasks.businessId);
  return new Map(rows.map((r) => [r.b, r.n]));
}

export const isLibraryCode = (code: string | null | undefined): code is string => !!code && LIB.has(code);
