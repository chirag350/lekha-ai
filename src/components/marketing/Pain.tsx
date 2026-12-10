import { getTranslations } from "next-intl/server";

/** Costs mentioned in the field interview and illustrated in the demo. */
export async function Pain() {
  const t = await getTranslations("pain");
  const rows = [["r1", "r1v"], ["r2", "r2v"], ["r3", "r3v"], ["r4", "r4v"]] as const;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12" aria-labelledby="pain-title">
      <h2 id="pain-title" className="max-w-xl text-[1.05rem] font-medium text-ink-2">{t("title")}</h2>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4 lg:gap-x-6">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-2 lg:border-l lg:border-line lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
            <dd className="amount order-first whitespace-nowrap text-[clamp(1.4rem,3.2vw,2.6rem)] text-ink">{t(v)}</dd>
            <dt className="max-w-[16rem] text-[0.98rem] leading-snug text-ink-2">{t(k)}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
