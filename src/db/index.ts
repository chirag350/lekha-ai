import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connect = (max: number) =>
  drizzle(
    postgres(process.env.DATABASE_URL!, {
      max,
      // Supavisor (Supabase port 6543, transaction mode) hangs on pipelined queries.
      max_pipeline: 1,
      prepare: false,
      fetch_types: false,
      connect_timeout: 10,
      idle_timeout: 15,
      max_lifetime: 60 * 5,
      query_timeout: 20,
      queue_timeout: 10,
      keep_alive: 30,
      unref_sockets: true,
    }),
    { schema },
  );
type DB = ReturnType<typeof connect>;

/**
 * On Cloudflare Workers a socket opened in one request can't be used by another, so each request gets its own
 * small client (keyed by the request's execution context, which OpenNext keeps per request). Everywhere else
 * (next dev, next start, Vercel, scripts) one shared pool is used.
 */
const CF = Symbol.for("__cloudflare-context__");
const perRequest = new WeakMap<object, DB>();
const g = globalThis as unknown as { __db?: DB; [CF]?: { ctx?: object } };

function current(): DB {
  const ctx = g[CF]?.ctx;
  if (ctx) {
    let d = perRequest.get(ctx);
    if (!d) perRequest.set(ctx, (d = connect(3)));
    return d;
  }
  return (g.__db ??= connect(5));
}

export const db = new Proxy({} as DB, {
  get(_, k) {
    const d = current();
    const v = Reflect.get(d, k, d);
    return typeof v === "function" ? v.bind(d) : v;
  },
});
export * as t from "./schema";

export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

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
