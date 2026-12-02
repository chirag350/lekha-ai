import { getTranslations } from "next-intl/server";
import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { Pain } from "@/components/marketing/Pain";
import { How } from "@/components/marketing/How";
import { CreditGuard } from "@/components/marketing/CreditGuard";
import { TruckShield } from "@/components/marketing/TruckShield";
import { ReturnDemo } from "@/components/marketing/ReturnDemo";
import { AskNotice } from "@/components/marketing/AskNotice";
import { Reveal } from "@/components/marketing/Reveal";
import { TryIt, Agents, WhereAndBharat, Accountants, Pricing, FinalCta, Footer } from "@/components/marketing/Sections";

export const dynamic = "force-dynamic";

export default async function Home() {
  const t = await getTranslations("nav");
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Pain />
        <How />
        <section id="features" aria-label={t("features")} className="space-y-28 pb-28 sm:space-y-36 sm:pb-36">
          <div className="mx-auto max-w-7xl px-4 sm:px-6"><Reveal><CreditGuard /></Reveal></div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6"><Reveal><TruckShield /></Reveal></div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6"><Reveal><ReturnDemo /></Reveal></div>
          <div className="mx-auto max-w-7xl px-4 sm:px-6"><AskNotice /></div>
        </section>
        <TryIt />
        <Agents />
        <WhereAndBharat />
        <Accountants />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
