/** pnpm db:seed — rebuilds the labelled demo data and writes the sample bills in public/samples. */
import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { seedDemo } = await import("@/db/demo-seed");
  await seedDemo({ writeSamples: true });
  console.log("Demo ready: Demo: Manjunath Hardware (20 bills, 6 planted mistakes), 2 more demo clients, demo accountant DEMO01. Demo PIN 1234.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
