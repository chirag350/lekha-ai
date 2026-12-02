import { getTranslations } from "next-intl/server";

/** What paperwork costs, read off like a counter display: the figure first, in red, then what it is. */
export async function Pain() {
  const t = await getTranslations("pain");
  const rows = [["r1", "r1v"], ["r2", "r2v"], ["r3", "r3v"], ["r4", "r4v"]] as const;
  return (
    <section className="band py-24 sm:py-32" aria-labelledby="pain-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="pain-title" className="display text-[clamp(2.4rem,5vw,4rem)] lg:col-span-7">{t("title")}</h2>
          <p className="max-w-md text-[1.15rem] leading-relaxed text-band-ink/75 lg:col-span-5">{t("sub")}</p>
        </div>
        <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-3 bg-band px-6 py-7 sm:px-7 sm:py-8">
              <dd className="amount order-first text-[clamp(2rem,3.4vw,2.75rem)] text-[#ff8a73]">{t(v)}</dd>
              <dt className="text-[1.02rem] leading-snug text-band-ink/80">{t(k)}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[1.15rem] font-medium">{t("total")}</p>
      </div>
    </section>
  );
}
