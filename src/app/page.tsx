import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { Pain } from "@/components/marketing/Pain";
import { Features } from "@/components/marketing/Features";
import { Month } from "@/components/marketing/Month";
import { Compliance } from "@/components/marketing/Compliance";
import { TryIt, Roles, PrivacyCard, Channels, Pricing, FinalCta, Footer } from "@/components/marketing/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Compliance />
        <Features />
        <TryIt />
        <Pain />
        <Month />
        <Roles />
        <PrivacyCard />
        <Channels />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
