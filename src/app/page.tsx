import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { Statement, AppFrame, How, Features, TryIt, Agents, Accountants, Pricing, Faq, Closing } from "@/components/landing/Sections";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Statement />
        <AppFrame />
        <How />
        <Features />
        <TryIt />
        <Agents />
        <Accountants />
        <Pricing />
        <Faq />
      </main>
      <Closing />
    </>
  );
}
