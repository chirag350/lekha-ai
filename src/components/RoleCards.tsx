import { getTranslations } from "next-intl/server";
import { ArrowRight, Coffee, Store, UtensilsCrossed } from "lucide-react";

const ROLES = [
  { k: "owner", href: "/demo?as=owner", Icon: Store },
  { k: "canteen", href: "/demo?as=canteen", Icon: UtensilsCrossed },
  { k: "janai", href: "/demo?as=janai", Icon: Coffee },
] as const;

/** One tap into each business profile, already filled with labelled demo data (Demo PIN: 2468). */
export async function RoleCards({ layout = "grid", tone = "light" }: { layout?: "grid" | "list"; tone?: "light" | "dark" }) {
  const t = await getTranslations("roles");
  const card = tone === "dark" ? "bg-white/[0.06] text-band-ink ring-white/12 hover:bg-white/[0.1]" : "bg-card text-ink ring-line hover:ring-ink-3";
  const sub = tone === "dark" ? "text-band-ink/65" : "text-ink-2";
  return (
    <ul className={layout === "grid" ? "grid gap-3 md:grid-cols-3" : "space-y-2.5"}>
      {ROLES.map(({ k, href, Icon }) => (
        <li key={k}>
          {/* A plain link: /demo sets the session and redirects, so it must not be prefetched. */}
          <a href={href} className={`lift group flex h-full items-center gap-4 rounded-[20px] p-4 ring-1 sm:p-5 ${card} ${layout === "grid" ? "md:flex-col md:items-start" : ""}`}>
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mark text-ink"><Icon className="size-5" strokeWidth={1.75} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1.05rem] font-semibold">{t(k)}</span>
              <span className={`mt-0.5 block text-[0.92rem] leading-snug ${sub}`}>{t(`${k}_d`)}</span>
            </span>
            <span className={`inline-flex shrink-0 items-center gap-1 text-[0.9rem] font-medium ${layout === "grid" ? "md:mt-2" : ""}`}>
              <span className={layout === "list" ? "sr-only" : ""}>{t("open")}</span><ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
