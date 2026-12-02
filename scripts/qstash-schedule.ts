/**
 * Creates (or replaces) the QStash schedule that calls /api/cron/tick every 5 minutes.
 * Run after APP_URL points at a public URL: pnpm cron:schedule
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { Client } from "@upstash/qstash";

async function main() {
  const token = process.env.QSTASH_TOKEN, app = process.env.APP_URL;
  if (!token) throw new Error("Set QSTASH_TOKEN in .env.local first");
  if (!app || app.includes("localhost")) throw new Error("APP_URL must be a public URL (QStash can't reach localhost)");
  const client = new Client({ token });
  const destination = `${app.replace(/\/$/, "")}/api/cron/tick`;
  for (const s of await client.schedules.list()) if (s.destination === destination) await client.schedules.delete(s.scheduleId);
  const { scheduleId } = await client.schedules.create({ destination, cron: "*/5 * * * *", method: "POST", retries: 2 });
  console.log(`✓ QStash schedule ${scheduleId}: POST ${destination} every 5 minutes (signed; verified with QSTASH_*_SIGNING_KEY).`);
}
main().catch((e) => { console.error(e); process.exit(1); });
