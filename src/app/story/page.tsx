import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { StoryMode } from "@/components/story/StoryMode";
import { StoryRead } from "@/components/story/StoryRead";
import { channelLinks } from "@/lib/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "A month at Vijaya Precision Works · Lekha.ai",
  description: "Story mode: one month of GST paperwork at a small machine shop in Peenya, and how Lekha.ai was built to carry it. Narrated with Sarvam Bulbul.",
};

/** Story mode (narrated, full screen). `?read=1` shows the whole story on one page. */
export default async function StoryPage({ searchParams }: { searchParams: Promise<{ read?: string }> }) {
  const { read } = await searchParams;
  const links = { telegram: channelLinks("Hi").telegram };
  if (read) return <StoryRead links={links} />;
  return (
    <>
      <StoryMode links={links} locale={await getLocale()} />
      <noscript>
        <p style={{ position: "fixed", inset: "auto 0 0 0", padding: 16, background: "#ffd84a", textAlign: "center", zIndex: 60 }}>
          Story mode needs JavaScript. <a href="/story?read=1">Read the whole story on one page</a>.
        </p>
      </noscript>
    </>
  );
}
