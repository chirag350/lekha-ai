import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { StoryMode } from "@/components/story/StoryMode";
import { StoryRead } from "@/components/story/StoryRead";
import { EvalScorecard } from "@/components/EvalScorecard";
import { loadEvalSnapshot } from "@/evals/snapshot";
import { channelLinks } from "@/lib/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "A month at Vijaya Precision Works · Lekha.ai",
  description: "Story mode: one month of MSME compliance & GST paperwork at a simulated Peenya machine shop, paired with field interviews and architecture.",
};

/** Story mode (narrated, full screen). `?read=1` shows the whole story on one page. */
export default async function StoryPage({ searchParams }: { searchParams: Promise<{ read?: string }> }) {
  const { read } = await searchParams;
  const links = { telegram: channelLinks("Hi").telegram };
  const snap = await loadEvalSnapshot();
  if (read) return <StoryRead links={links} snap={snap} scorecard={<EvalScorecard compact />} />;
  return (
    <>
      <StoryMode links={links} locale={await getLocale()} snap={snap} />
      <noscript>
        <p style={{ position: "fixed", inset: "auto 0 0 0", padding: 16, background: "#ffd84a", textAlign: "center", zIndex: 60 }}>
          Story mode needs JavaScript. <a href="/story?read=1">Read the whole story on one page</a>.
        </p>
      </noscript>
    </>
  );
}
