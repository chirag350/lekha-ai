"use client";
import Grainient from "@/components/bits/Grainient/Grainient";

/** The lit ground behind the hero window: React Bits Grainient in the page's cobalt and frost, slow and calm. */
export function HeroArt() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,#f7f8ff_0%,#c9d3f6_55%,#7d8cf0_100%)]" aria-hidden="true">
      <Grainient className="absolute inset-0" colors={["#eef0ff", "#9aa8ff", "#1f2de6"]} angle={135} speed={0.35} grainAmount={0.08} softness={0.75} lightMode intro={false} />
    </div>
  );
}
