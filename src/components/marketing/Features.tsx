import { getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { CreditGuard } from "./CreditGuard";
import { TruckShield } from "./TruckShield";
import { ReturnDemo } from "./ReturnDemo";
import { Approve, Ask, Voice } from "./AskNotice";

export async function Features() {
  const t = await getTranslations();
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16" aria-labelledby="features-title">
      <div className="max-w-2xl">
        <h2 id="features-title" className="display text-[clamp(2rem,4.3vw,3.2rem)]">{t("feat.title")}</h2>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12 [&>*]:min-w-0">
        <CreditGuard className="lg:col-span-7" />
        <TruckShield className="lg:col-span-5" host={new URL(env.APP_URL).host} />
        <ReturnDemo className="lg:col-span-7" />
        <Ask className="lg:col-span-5" />
        <Voice className="lg:col-span-6" />
        <Approve className="lg:col-span-6" />
      </div>
    </section>
  );
}
