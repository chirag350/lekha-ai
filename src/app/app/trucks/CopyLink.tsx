"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";
export function CopyLink({ url, label, done }: { url: string; label: string; done: string }) {
  return <button onClick={() => { navigator.clipboard.writeText(url); toast.success(done); }} className="inline-flex items-center gap-2 rounded-full bg-sheet px-4 py-2.5 text-[0.95rem] font-semibold ring-1 ring-line"><Copy className="size-4" />{label}</button>;
}
