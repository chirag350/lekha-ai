"use client";
import { useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { driver, type DriveStep, type Side } from "driver.js";
import "driver.js/dist/driver.css";
import "./tour.css";
import { Compass } from "lucide-react";

type Step = { el: string; k: string; side?: Side };

// Which tour belongs to which page. Elements carry data-tour="…"; a step whose element isn't on screen is skipped.
const TOURS: { match: (p: string) => boolean; id: string; steps: Step[] }[] = [
  { id: "owner", match: (p) => p === "/app", steps: [
    { el: "status", k: "o1", side: "bottom" }, { el: "money", k: "o2", side: "bottom" }, { el: "return", k: "o3" }, { el: "bills", k: "o4", side: "top" },
    { el: "send", k: "o5" }, { el: "ask", k: "o6" }, { el: "nav", k: "o7" },
  ] },
  { id: "ca", match: (p) => p === "/ca", steps: [
    { el: "summary", k: "c1", side: "bottom" }, { el: "clients", k: "c2", side: "top" }, { el: "approve", k: "c3", side: "left" }, { el: "nav", k: "c4" },
  ] },
  { id: "janai", match: (p) => p === "/janai", steps: [
    { el: "find", k: "j1", side: "bottom" }, { el: "demo-owner", k: "j2", side: "bottom" }, { el: "new-owner", k: "j3", side: "top" },
  ] },
  { id: "janai-visit", match: (p) => p.startsWith("/janai/"), steps: [
    { el: "steps", k: "k1", side: "right" }, { el: "current", k: "k2", side: "left" }, { el: "pin", k: "k3", side: "right" },
  ] },
];

const visible = (sel: string) => [...document.querySelectorAll<HTMLElement>(`[data-tour="${sel}"]`)].find((e) => e.getClientRects().length > 0 && e.offsetParent !== null);
const seenKey = (id: string) => `lekha-tour-${id}`;
const seen = (id: string) => { try { return localStorage.getItem(seenKey(id)) === "1"; } catch { return true; } };
const markSeen = (id: string) => { try { localStorage.setItem(seenKey(id), "1"); } catch { /* private mode: the tour just shows again */ } };

/** A "Tour" button for the current page. On demo data it also starts once by itself. */
export function TourButton({ auto = false, className = "" }: { auto?: boolean; className?: string }) {
  const t = useTranslations("tour");
  const path = usePathname();
  const tour = TOURS.find((x) => x.match(path));

  const run = useCallback(() => {
    if (!tour) return;
    const steps: DriveStep[] = tour.steps.flatMap((s) => {
      const el = visible(s.el);
      return el ? [{ element: el, popover: { title: t(`${s.k}_t`), description: t(`${s.k}_d`), side: s.side, align: "start" as const } }] : [];
    });
    if (!steps.length) return;
    markSeen(tour.id);
    driver({
      steps, showProgress: true, progressText: `{{current}} ${t("of")} {{total}}`,
      nextBtnText: t("next"), prevBtnText: t("prev"), doneBtnText: t("done"),
      popoverClass: "lekha-tour", overlayColor: "#111512", overlayOpacity: 0.55, stagePadding: 6, stageRadius: 16, smoothScroll: true,
    }).drive();
  }, [tour, t]);

  useEffect(() => {
    if (!auto || !tour || seen(tour.id)) return;
    const id = setTimeout(run, 700); // let the page settle so positions are right
    return () => clearTimeout(id);
  }, [auto, tour, run]);

  if (!tour) return null;
  return (
    <button type="button" onClick={run} className={`press inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 text-[0.85rem] font-medium text-band-ink hover:bg-band-2 ${className}`}>
      <Compass className="size-3.5" strokeWidth={2} /><span className="max-sm:sr-only">{t("start")}</span>
    </button>
  );
}
