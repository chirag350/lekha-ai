import { getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { CreditGuard } from "./CreditGuard";
import { TruckShield } from "./TruckShield";
import { ReturnDemo } from "./ReturnDemo";
import { Approve, Ask, Notice, Voice } from "./AskNotice";

export async function Features() {
  const t = await getTranslations();
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32" aria-labelledby="features-title">
      <div className="max-w-2xl">
        <h2 id="features-title" className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">{t("feat.title")}</h2>
        <p className="mt-4 text-[1.05rem] text-ink-3">{t("feat.sub")}</p>
      </div>
      <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-6 [&>*]:min-w-0">
        <CreditGuard className="lg:col-span-4" />
        <TruckShield className="lg:col-span-2" host={new URL(env.APP_URL).host} />
        <ReturnDemo className="lg:col-span-3" />
        <Ask className="lg:col-span-3" />
        <Notice className="lg:col-span-2" />
        <Voice className="lg:col-span-2" />
        <Approve className="lg:col-span-2" />
      </div>
    </section>
  );
}
