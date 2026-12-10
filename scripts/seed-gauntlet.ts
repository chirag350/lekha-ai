/**
 * The 6-mistake gauntlet (second, labelled demo business). Resets ONLY that business, then checks 6/6.
 *   pnpm gauntlet          → reset + check   (run this right before the pitch)
 *   pnpm gauntlet:check    → check only
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { seedGauntlet, checkGauntlet } = await import("@/db/gauntlet-seed");
  const { GAUNTLET_NAME } = await import("@/db/demo-names");
  if (!process.argv.includes("--check")) {
    const t0 = Date.now();
    const r = await seedGauntlet();
    console.log(`Reset "${GAUNTLET_NAME}" in ${((Date.now() - t0) / 1000).toFixed(1)}s — return month ${r.period}, DRC-01C month ${r.history}.`);
  }
  const checks = await checkGauntlet();
  for (const c of checks) console.log(`${c.ok ? "✅" : "❌"} ${c.n ? `${c.n}. ` : ""}${c.name}\n     ${c.detail}`);
  const planted = checks.filter((c) => c.n >= 1 && c.n <= 6);
  const caught = planted.filter((c) => c.ok).length;
  const allOk = checks.every((c) => c.ok);
  console.log(`\n${caught}/6 planted mistakes caught${allOk ? "" : " — see ❌ above"}.`);
  console.log("Open: /demo?as=owner (Vijaya Precision Works) · /demo?as=canteen (FSSAI Canteen) · /mock-portal (failure demo)");
  process.exit(allOk ? 0 : 1);
}
main().catch((e) => { console.error(e); process.exit(1); });
