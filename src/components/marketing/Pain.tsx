import { getTranslations } from "next-intl/server";

/** What GST paperwork costs today: four figures from the deck, read left to right. */
export async function Pain() {
  const t = await getTranslations("pain");
  const rows = [["r1", "r1v"], ["r2", "r2v"], ["r3", "r3v"], ["r4", "r4v"]] as const;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32" aria-labelledby="pain-title">
      <div className="border-t border-line-strong pt-8">
        <h2 id="pain-title" className="max-w-xl text-[1.05rem] font-medium text-ink-2">{t("title")}</h2>
        <dl className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-2 lg:border-l lg:border-line lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
              <dd className="amount order-first whitespace-nowrap text-[clamp(2rem,2.7vw,2.6rem)] text-ink">{t(v)}</dd>
              <dt className="max-w-[16rem] text-[0.98rem] leading-snug text-ink-2">{t(k)}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-10 text-[1.25rem] font-medium"><span className="marker">{t("total")}</span></p>
      </div>
    </section>
  );
}
