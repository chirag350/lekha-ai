import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { ChevronRight, Search } from "lucide-react";
import { db, t as T } from "@/db";
import { requireOperator } from "@/lib/guard";
import { checkGstin } from "@/gst/gstin";
import { NewOwner } from "./ui";

const norm = (raw: string) => { const d = raw.replace(/\D/g, ""); return d.length === 10 ? `91${d}` : d.length === 12 && d.startsWith("91") ? d : null; };

/** Find an owner by exact phone or GSTIN (no browsing), or onboard a new one. */
export default async function Janai({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const op = await requireOperator();
  const t = await getTranslations("janai");
  const { q = "" } = await searchParams;
  let found: { id: string; name: string; phone4: string | null; pin: boolean; consent: boolean }[] = [];
  if (q.trim()) {
    const phone = norm(q), g = checkGstin(q);
    const rows = phone
      ? await db.select({ b: T.businesses, u: T.users }).from(T.businesses).innerJoin(T.users, eq(T.users.id, T.businesses.ownerId)).where(eq(T.users.phone, phone))
      : g.ok ? await db.select({ b: T.businesses, u: T.users }).from(T.businesses).innerJoin(T.users, eq(T.users.id, T.businesses.ownerId)).where(eq(T.businesses.gstin, g.gstin)) : [];
    found = rows.map(({ b, u }) => ({ id: b.id, name: b.name, phone4: u.phone?.slice(-4) ?? null, pin: !!b.assistedPinHash, consent: !!b.assistedConsentAt }));
  }
  const recent = await db.selectDistinct({ id: T.businesses.id, name: T.businesses.name }).from(T.auditLog).innerJoin(T.businesses, eq(T.businesses.id, T.auditLog.businessId))
    .where(and(eq(T.auditLog.actorId, op.id), eq(T.auditLog.action, "janai.visit_started"))).limit(8);
  const row = "flex items-center justify-between gap-3 rounded-[var(--radius)] bg-card px-4 py-3.5 ring-1 ring-line";
  return (
    <div className="space-y-6">
      <section>
        <h1 className="headline text-[1.8rem]">{t("find_title")}</h1>
        <form className="mt-3 flex gap-2">
          <label htmlFor="q" className="sr-only">{t("find_ph")}</label>
          <input id="q" name="q" defaultValue={q} inputMode="text" placeholder={t("find_ph")} autoComplete="off"
            className="h-12 min-w-0 flex-1 rounded-xl bg-card px-4 text-[1.05rem] ring-1 ring-line outline-none focus:ring-2 focus:ring-blue" />
          <button className="press grid size-12 place-items-center rounded-full bg-blue hover:bg-blue-2 text-white" aria-label={t("find")}><Search className="size-5" /></button>
        </form>
        <p className="mt-2 text-[0.85rem] text-ink-3">{t("find_hint")}</p>
        {q.trim() && (
          <ul className="mt-3 space-y-2">
            {found.map((f) => (
              <li key={f.id}><Link href={`/janai/${f.id}`} className={row}>
                <span><span className="block font-medium">{f.name.replace(/^Demo: /, "")}</span>
                  <span className="text-[0.85rem] text-ink-3">{f.phone4 ? `•••• ${f.phone4}` : ""} {f.pin ? "" : `· ${t("no_pin_yet")}`}</span></span>
                <ChevronRight className="size-5 text-ink-3" /></Link></li>
            ))}
            {!found.length && <li className="rounded-[var(--radius)] bg-card px-4 py-4 text-ink-2 ring-1 ring-line">{t("not_found")}</li>}
          </ul>
        )}
      </section>
      {!!recent.length && (
        <section>
          <h2 className="text-[1.05rem] font-semibold">{t("recent")}</h2>
          <ul className="mt-2 space-y-2">{recent.map((r) => (
            <li key={r.id}><Link href={`/janai/${r.id}`} className={row}><span className="font-medium">{r.name.replace(/^Demo: /, "")}</span><ChevronRight className="size-5 text-ink-3" /></Link></li>
          ))}</ul>
        </section>
      )}
      <section>
        <h2 className="text-[1.05rem] font-semibold">{t("new_title")}</h2>
        <p className="text-[0.9rem] text-ink-2">{t("new_sub")}</p>
        <NewOwner />
      </section>
    </div>
  );
}
