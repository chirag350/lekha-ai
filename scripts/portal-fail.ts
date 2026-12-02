/**
 * Demo: make the next N calls to the (simulated) GST portal fail, then watch Lekha recover.
 *   pnpm portal:fail      → next 1 call fails
 *   pnpm portal:fail 2    → next 2 calls fail
 *   pnpm portal:fail 0    → clear
 */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const n = Number(process.argv[2] ?? 1);
  const { setPortalFailures } = await import("@/portal");
  const v = await setPortalFailures(Number.isFinite(n) ? n : 1);
  console.log(v ? `The next ${v} mock GST portal call(s) will fail. Approvals are kept and the scheduler retries.` : "Cleared: the mock GST portal works normally.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
