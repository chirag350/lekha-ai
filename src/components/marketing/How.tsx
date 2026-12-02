import { getTranslations } from "next-intl/server";
import { Camera, ScanText, ShieldCheck, FileSpreadsheet, Lock } from "lucide-react";

/** One bill's path as a track. Only the last step needs a person. */
export async function How() {
  const t = await getTranslations("how");
  const steps = [
    { k: "s1", Icon: Camera }, { k: "s2", Icon: ScanText }, { k: "s3", Icon: ShieldCheck },
    { k: "s4", Icon: FileSpreadsheet }, { k: "s5", Icon: Lock },
  ] as const;
  return (
    <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="how-title">
      <h2 id="how-title" className="display max-w-3xl text-[clamp(2.2rem,4.8vw,3.75rem)]">{t("title")}</h2>
      <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        <span aria-hidden="true" className="absolute left-6 right-6 top-6 hidden h-px bg-line-strong lg:block" />
        {steps.map(({ k, Icon }, i) => {
          const you = i === 4;
          return (
            <li key={k} className="relative">
              <span className={`relative grid size-12 place-items-center rounded-xl ${you ? "bg-safe text-white" : "border border-line-strong bg-card text-band"}`}>
                <Icon className="size-[22px]" strokeWidth={1.75} />
              </span>
              <h3 className="headline mt-5 text-[1.5rem]">{t(k)}</h3>
              <p className="mt-2 max-w-[22rem] text-[1rem] leading-relaxed text-ink-2">{t(`${k}d`)}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
