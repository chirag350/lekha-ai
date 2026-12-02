import { getTranslations } from "next-intl/server";

export async function Pain() {
  const t = await getTranslations("pain");
  const rows = [["r1", "r1v"], ["r2", "r2v"], ["r3", "r3v"], ["r4", "r4v"]] as const;
  return (
    <section className="cloth py-24 sm:py-32" aria-labelledby="pain-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 id="pain-title" className="display text-[clamp(2.4rem,5vw,4rem)] text-cloth-ink">{t("title")}</h2>
          <p className="mt-6 max-w-md text-[1.15rem] leading-relaxed text-cloth-ink/85">{t("sub")}</p>
        </div>
        <div className="lg:col-span-7">
          {/* A debit page from the owner's own account book, stitched onto the cloth. */}
          <div className="stitch rounded-[20px] p-2 sm:p-3">
            <div className="ledger-soft overflow-hidden rounded-xl text-ink shadow-[0_8px_24px_rgb(0_0_0/0.18)]">
              <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-margin/50 px-5 pb-3 pt-4 sm:px-8">
                <span className="colhead">{t("col_what")}</span><span className="colhead">{t("col_amount")}</span>
              </div>
              <dl>
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-[var(--rule-strong)] px-5 py-4 sm:px-8 sm:py-5">
                    <dt className="text-[1.05rem] leading-snug text-ink-2">{t(k)}</dt>
                    <dd className="headline tnum text-right text-[1.6rem] text-risk sm:text-[2rem]">{t(v)}</dd>
                  </div>
                ))}
              </dl>
              <p className="px-5 py-5 text-[1.1rem] font-medium sm:px-8">{t("total")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
