import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const g = globalThis as unknown as { __pg?: ReturnType<typeof postgres> };
const client = g.__pg ?? postgres(process.env.DATABASE_URL!, { max: 5, prepare: false });
if (process.env.NODE_ENV !== "production") g.__pg = client;

export const db = drizzle(client, { schema });
export * as t from "./schema";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * The ONLY way rows that audit_log points at may be deleted: a person erasing their own data, or the labelled
 * demo reset. Inside this transaction the append-only trigger lets the foreign-key cascades through
 * (src/db/guards.sql). Never use it for anything else.
 */
export function eraseWithAudit<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('lekha.audit_erasure', 'on', true)`);
    return fn(tx);
  });
}
