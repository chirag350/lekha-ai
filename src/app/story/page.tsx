import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { StoryMode } from "@/components/story/StoryMode";
import { StoryRead } from "@/components/story/StoryRead";
import type { StoryEvalSummary } from "@/components/story/Scenes";
import { loadEvalSnapshot } from "@/evals/snapshot";
import { channelLinks } from "@/lib/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "A month at Vijaya Precision Works · Lekha.ai",
  description: "Follow a fictional machine shop through a month of bills, deadlines and a GST return, plus architecture, evals and pricing.",
};

async function getStoryEvals(): Promise<StoryEvalSummary | null> {
  const snap = await loadEvalSnapshot();
  if (!snap) return null;
  const byId = new Map(snap.results.map((r) => [r.suite, r]));
  const billsRead = byId.get("bills.read");
  const rulesAns = byId.get("rules.answers");
  const noticesMath = byId.get("notices.math");
  const noticesDrafts = byId.get("notices.drafts");
  const gauntlet = byId.get("gauntlet");
  return {
    runDate: snap.runId.slice(0, 10),
    passedSuites: snap.results.filter((r) => r.status === "pass").length,
    totalSuites: snap.results.length,
    fieldAccuracy: String(billsRead?.metrics?.["field accuracy"] ?? "—"),
    readP50: String(billsRead?.metrics?.["read time p50"] ?? "—"),
    readP95: String(billsRead?.metrics?.["read time p95"] ?? "—"),
    fadedCatch: String(billsRead?.metrics?.["faded/blurry catch rate"] ?? "—"),
    rulesCorrect: String(rulesAns?.metrics?.correct ?? "—"),
    trapRefusal: String(rulesAns?.metrics?.["trap refusal"] ?? "—"),
    noticesMath: String(noticesMath?.metrics?.correct ?? "—"),
    noticesDrafts: String(noticesDrafts?.metrics?.valid ?? "—"),
    gauntlet: String(gauntlet?.metrics?.caught ?? "—"),
  };
}

/** Story mode (narrated, full screen). `?read=1` shows the whole story on one page. */
export default async function StoryPage({ searchParams }: { searchParams: Promise<{ read?: string }> }) {
  const { read } = await searchParams;
  const [links, evals] = await Promise.all([
    Promise.resolve({ telegram: channelLinks("Hi").telegram }),
    getStoryEvals(),
  ]);
  if (read) return <StoryRead links={links} evals={evals} />;
  return (
    <>
      <StoryMode links={links} locale={await getLocale()} evals={evals} />
      <noscript>
        <p style={{ position: "fixed", inset: "auto 0 0 0", padding: 16, background: "#ffd84a", textAlign: "center", zIndex: 60 }}>
          Enable JavaScript to play the story. <a href="/story?read=1">Read the whole story on one page</a>.
        </p>
      </noscript>
    </>
  );
}
