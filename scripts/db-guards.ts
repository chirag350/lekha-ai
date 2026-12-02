/** Applies src/db/guards.sql (append-only audit log trigger + backfills). Run by `pnpm db:push`. */
import { config } from "dotenv";
config({ path: ".env.local" });
import { readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

async function main() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false, onnotice: () => {} });
  const text = await readFile(path.join(process.cwd(), "src/db/guards.sql"), "utf8");
  await sql.unsafe(text);
  console.log("Database guards applied: audit_log is append-only.");
  await sql.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
