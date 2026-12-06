import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { Pain } from "@/components/marketing/Pain";
import { Features } from "@/components/marketing/Features";
import { Month } from "@/components/marketing/Month";
import { Compliance } from "@/components/marketing/Compliance";
import { TryIt, Roles, Stack, Agents, WhereAndBharat, Accountants, Pricing, FinalCta, Footer } from "@/components/marketing/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Pain />
        <TryIt />
        <Month />
        <Features />
        <Compliance />
        <Roles />
        <Stack />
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
