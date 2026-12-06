"use client";
import { toast } from "sonner";

/** An amount the owner types into the portal: tap to copy it exactly. */
export function CopyAmount({ value, done }: { value: string; done: string }) {
  return (
    <button type="button" onClick={() => { navigator.clipboard?.writeText(value).then(() => toast.success(`${done}: ${value}`), () => {}); }}
      className="tnum rounded-md bg-ground px-2 py-1 text-right font-medium ring-1 ring-line hover:ring-ink-3 active:scale-[0.98]">
      {value}
    </button>
  );
}
