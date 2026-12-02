"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2 } from "lucide-react";

export function VehicleForm({ token, existing }: { token: string; existing: string | null }) {
  const t = useTranslations("transporter");
  const [vehicle, setVehicle] = useState(existing ?? "");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "bad" | "expired">(existing ? "done" : "idle");
  const [saved, setSaved] = useState(existing ?? "");
  if (state === "done") return <p className="enter mt-6 flex items-start gap-3 rounded-xl bg-leaf-soft p-4 text-[1.15rem] font-medium text-leaf"><CheckCircle2 className="mt-0.5 size-6 shrink-0" />{t("done", { vehicle: saved })}</p>;
  return (
    <form className="mt-6 space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setState("busy");
      const r = await fetch("/api/transporter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, vehicle, name }) });
      const j = await r.json();
      if (r.ok) { setSaved(j.vehicle); setState("done"); } else setState(j.error === "expired" ? "expired" : "bad");
    }}>
      <label className="block">
        <span className="text-[1.05rem] font-semibold">{t("vehicle")}</span>
        <input value={vehicle} onChange={(e) => setVehicle(e.target.value.toUpperCase())} placeholder={t("vehicle_ph")} autoCapitalize="characters" autoComplete="off" required
          className="mt-2 h-16 w-full rounded-xl border-2 border-ink bg-white px-4 text-center text-[1.6rem] font-bold tracking-[0.12em] outline-none focus:border-royal" />
      </label>
      {state === "bad" && <p className="text-risk">{t("bad")}</p>}
      {state === "expired" && <p className="text-risk">{t("expired")}</p>}
      <label className="block">
        <span className="text-[0.95rem] text-ink-2">{t("name")}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl bg-paper px-4 ring-1 ring-line outline-none focus:ring-2 focus:ring-royal" />
      </label>
      <button disabled={state === "busy"} className="press flex h-14 w-full items-center justify-center gap-2 rounded-full bg-wa text-[1.15rem] font-semibold text-white disabled:opacity-60">
        {state === "busy" && <Loader2 className="size-5 animate-spin" />}{t("save")}
      </button>
    </form>
  );
}
