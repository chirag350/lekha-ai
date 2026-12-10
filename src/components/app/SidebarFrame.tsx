"use client";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

// Remembered per browser. If storage is blocked, it still works for this page view.
const KEY = "lekha-sidebar";
let memory = false;
const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return memory; } };
const subscribe = (cb: () => void) => { window.addEventListener("storage", cb); window.addEventListener(KEY, cb); return () => { window.removeEventListener("storage", cb); window.removeEventListener(KEY, cb); }; };

/** The desktop sidebar that folds down to icons. Everything inside reads the state from the `sb` group. */
export function SidebarFrame({ brand, sidebar, children, tone = "owner" }: { brand: React.ReactNode; sidebar: React.ReactNode; children: React.ReactNode; tone?: "owner" | "ca" }) {
  const t = useTranslations("app");
  const collapsed = useSyncExternalStore(subscribe, read, () => false);
  const toggle = () => {
    memory = !collapsed;
    try { localStorage.setItem(KEY, memory ? "1" : "0"); } catch { /* memory only */ }
    window.dispatchEvent(new Event(KEY));
  };
  const ca = tone === "ca";
  return (
    <div data-collapsed={collapsed} className={`group/sb min-h-dvh ${ca ? "bg-[#F1F5FA]" : "bg-ground"} lg:grid lg:grid-cols-[17rem_1fr] lg:transition-[grid-template-columns] lg:duration-300 lg:ease-[var(--ease-drawer)] lg:data-[collapsed=true]:grid-cols-[5.5rem_1fr]`}>
      <div className={`hidden min-w-0 border-r lg:block ${ca ? "border-[#1E3354] bg-[#0F1B2D] text-slate-100" : "border-line bg-card"}`}>
        <aside className="sticky top-0 flex h-dvh flex-col gap-5 overflow-y-auto overflow-x-hidden px-4 py-5 group-data-[collapsed=true]/sb:px-3">
          <div className="flex items-center justify-between gap-2 group-data-[collapsed=true]/sb:flex-col">
            {brand}
            <button type="button" onClick={toggle} aria-label={collapsed ? t("expand") : t("collapse")} title={collapsed ? t("expand") : t("collapse")} aria-expanded={!collapsed}
              className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-150 ${ca ? "text-slate-300 hover:bg-white/10 hover:text-white" : "text-ink-3 hover:bg-ground hover:text-ink"}`}>
              {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
            </button>
          </div>
          {sidebar}
        </aside>
      </div>
      {children}
    </div>
  );
}
