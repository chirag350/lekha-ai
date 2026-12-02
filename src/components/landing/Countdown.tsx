"use client";
import { useEffect, useState } from "react";

/** Rule 138(10): 180 km → valid till midnight of the next day (IST). Ticks once a second. */
export function Countdown() {
  const [left, setLeft] = useState("—");
  useEffect(() => {
    const tick = () => {
      const now = new Date(); const ist = new Date(now.getTime() + 5.5 * 3600_000);
      const end = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1, 23, 59, 59) - 5.5 * 3600_000;
      const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
      setLeft(`${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`);
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{left}</span>;
}
