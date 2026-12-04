import { Header } from "@/components/marketing/Header";
import { Hero } from "@/components/marketing/Hero";
import { Pain } from "@/components/marketing/Pain";
import { Features } from "@/components/marketing/Features";
import { TryIt, Roles, Stack, Agents, WhereAndBharat, Accountants, Pricing, FinalCta, Footer } from "@/components/marketing/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Pain />
        <Features />
        <TryIt />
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
