import { getTranslations } from "next-intl/server";
import { Stamp } from "@/components/brand";

/** One bill's path, written as columns on a single ruled sheet. The stamp appears only where a person approves. */
export async function How() {
  const t = await getTranslations("how");
  const ta = await getTranslations("app");
  const steps = ["s1", "s2", "s3", "s4", "s5"] as const;
  return (
    <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="how-title">
      <h2 id="how-title" className="display max-w-3xl text-[clamp(2.2rem,4.8vw,3.75rem)]">{t("title")}</h2>
      <ol className="ledger-soft mt-12 grid overflow-hidden rounded-2xl ring-1 ring-line sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((k, i) => (
          <li key={k} className="relative flex flex-col border-line px-6 py-7 max-lg:border-b lg:border-l lg:first:border-l-0 sm:max-lg:odd:border-r">
            <span className="tnum text-[0.875rem] text-ink-3">{i + 1}</span>
            <h3 className="headline mt-2 text-[1.6rem]">{t(k)}</h3>
            <p className="mt-2 text-[1rem] leading-relaxed text-ink-2">{t(`${k}d`)}</p>
            {i === 4 && <div className="mt-5"><Stamp tone="leaf" tilt={-5} className="text-[0.8rem]">{ta("approved")}</Stamp></div>}
          </li>
        ))}
      </ol>
    </section>
  );
}
