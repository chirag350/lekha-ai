import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { Features } from "@/components/marketing/Features";
import { Compliance } from "@/components/marketing/Compliance";
import { Month } from "@/components/marketing/Month";
import { TryIt, Roles, PrivacyCard, Pricing, FinalCta, Footer } from "@/components/marketing/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Features />
        <Compliance />
        <TryIt />
        <Roles />
        <Pricing />
        <Month />
        <PrivacyCard />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
