"use client";
import CountUp from "@/components/bits/CountUp/CountUp";

/** React Bits CountUp, counted once when it scrolls into view; reduced motion shows the number. */
export function Count({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  return <>{prefix}<CountUp from={0} to={to} duration={1.1} easing="expo" separator="," trigger="view" />{suffix}</>;
}
