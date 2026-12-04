import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ChevronRight, KeyRound, Search, UserPlus } from "lucide-react";
import { db, t as T } from "@/db";
import { requireOperator } from "@/lib/guard";
import { checkGstin } from "@/gst/gstin";
import { findGauntlet } from "@/db/gauntlet-seed";
import { JANAI_DEMO_PIN, JANAI_OPERATOR_NAME } from "@/db/demo-names";
import { NewOwner } from "./ui";

const norm = (raw: string) => { const d = raw.replace(/\D/g, ""); return d.length === 10 ? `91${d}` : d.length === 12 && d.startsWith("91") ? d : null; };
const clean = (n: string) => n.replace(/^Demo: /, "");

/** Find an owner by exact phone or GSTIN (no browsing), or onboard a new one. */
export default async function Janai({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const op = await requireOperator();
  const t = await getTranslations("janai");
  const { q = "" } = await searchParams;
  let found: { id: string; name: string; phone4: string | null; pin: boolean }[] = [];
  if (q.trim()) {
    const phone = norm(q), g = checkGstin(q);
    const rows = phone
      ? await db.select({ b: T.businesses, u: T.users }).from(T.businesses).innerJoin(T.users, eq(T.users.id, T.businesses.ownerId)).where(eq(T.users.phone, phone))
      : g.ok ? await db.select({ b: T.businesses, u: T.users }).from(T.businesses).innerJoin(T.users, eq(T.users.id, T.businesses.ownerId)).where(eq(T.businesses.gstin, g.gstin)) : [];
    found = rows.map(({ b, u }) => ({ id: b.id, name: b.name, phone4: u.phone?.slice(-4) ?? null, pin: !!b.assistedPinHash }));
  }
  const recent = await db.selectDistinct({ id: T.businesses.id, name: T.businesses.name }).from(T.auditLog).innerJoin(T.businesses, eq(T.businesses.id, T.auditLog.businessId))
    .where(and(eq(T.auditLog.actorId, op.id), eq(T.auditLog.action, "janai.visit_started"))).limit(8);
  const demoBiz = op.name === JANAI_OPERATOR_NAME ? await findGauntlet() : null;
  const row = "flex min-h-16 items-center gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-line transition-colors duration-150 hover:ring-ink-3";
  const avatar = (n: string) => <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ground font-semibold" aria-hidden="true">{clean(n).slice(0, 1)}</span>;

  return (
    <>
      <h1 className="text-[1.85rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[2.4rem]">{t("home_title")}</h1>
      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <section className="rounded-[24px] bg-card p-5 ring-1 ring-line sm:p-6" data-tour="find">
            <h2 className="text-[1.15rem] font-semibold">{t("find_title")}</h2>
            <form className="mt-4 flex gap-2">
              <label htmlFor="q" className="sr-only">{t("find_ph")}</label>
              <input id="q" name="q" defaultValue={q} placeholder={t("find_ph")} autoComplete="off"
                className="h-13 min-w-0 flex-1 rounded-full bg-ground px-5 text-[1.05rem] ring-1 ring-line outline-none focus:ring-2 focus:ring-ink" />
              <button className="press inline-flex h-13 shrink-0 items-center gap-2 rounded-full bg-band px-5 font-medium text-band-ink hover:bg-band-2"><Search className="size-5" /><span className="hidden sm:inline">{t("find")}</span></button>
            </form>
            <p className="mt-3 text-[0.9rem] text-ink-3">{t("find_hint")}</p>
            {q.trim() && (
              <ul className="mt-4 space-y-2">
                {found.map((f) => (
                  <li key={f.id}><Link href={`/janai/${f.id}`} className={row}>
                    {avatar(f.name)}
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{clean(f.name)}</span>
                      <span className="text-[0.85rem] text-ink-3">{f.phone4 ? `•••• ${f.phone4}` : ""}{f.pin ? "" : ` · ${t("no_pin_yet")}`}</span></span>
                    <ChevronRight className="size-5 text-ink-3" /></Link></li>
                ))}
                {!found.length && <li className="rounded-2xl bg-ground px-4 py-4 text-ink-2">{t("not_found")}</li>}
              </ul>
            )}
          </section>
          {!!recent.length && (
            <section>
              <h2 className="text-[1.05rem] font-semibold">{t("recent")}</h2>
              <ul className="mt-3 space-y-2">{recent.map((r) => (
                <li key={r.id}><Link href={`/janai/${r.id}`} className={row}>{avatar(r.name)}<span className="min-w-0 flex-1 truncate font-medium">{clean(r.name)}</span><ChevronRight className="size-5 text-ink-3" /></Link></li>
              ))}</ul>
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-5">
          {demoBiz && (
            <Link href={`/janai/${demoBiz.id}`} data-tour="demo-owner" className="lift group block rounded-[24px] bg-band p-6 text-band-ink">
              <span className="text-[0.85rem] font-medium text-mark">{t("demo_owner")}</span>
              <span className="mt-2 block text-[1.35rem] font-semibold leading-tight">{clean(demoBiz.name)}</span>
              <span className="mono mt-1 block text-[0.82rem] text-band-ink/60">{demoBiz.gstin}</span>
              <span className="mt-2 block text-[0.95rem] text-band-ink/75">{t("demo_owner_d")}</span>
              <span className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[0.88rem]"><KeyRound className="size-4 text-mark" />PIN {JANAI_DEMO_PIN}</span>
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mark px-5 font-medium text-ink">{t("open")}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
              </span>
            </Link>
          )}
          <details className="group/new rounded-[24px] bg-card ring-1 ring-line" data-tour="new-owner">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ground"><UserPlus className="size-5" strokeWidth={1.75} /></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">{t("new_open")}</span><span className="block text-[0.9rem] text-ink-2">{t("new_sub")}</span></span>
              <ChevronRight className="size-5 text-ink-3 transition-transform duration-200 group-open/new:rotate-90" />
            </summary>
            <div className="border-t border-line p-5 sm:p-6"><NewOwner /></div>
          </details>
        </div>
      </div>
    </>
  );
}
