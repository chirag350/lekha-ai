import { sql } from "drizzle-orm";
import { db } from "@/db";
import { embed } from "./gemini";
import { env } from "@/lib/env";

export type RuleHit = { code: string; title: string; body: string; sourceName: string; sourceUrl: string; effectiveFrom: string };

/** Finds the rules in force today that best match the question. Vector search, with full-text as a backup. */
export async function findRules(query: string, k = 4): Promise<RuleHit[]> {
  const today = new Date().toISOString().slice(0, 10);
  const cols = sql`code, title, body, source_name as "sourceName", source_url as "sourceUrl", effective_from::text as "effectiveFrom"`;
  const inForce = sql`effective_from <= ${today} and (effective_to is null or effective_to > ${today})`;
  if (env.GEMINI_API_KEY) {
    try {
      const [v] = await embed([query], "RETRIEVAL_QUERY");
      const vec = `[${v.join(",")}]`;
      const rows = await db.execute(sql`select ${cols} from gst_rules where ${inForce} and embedding is not null
        order by embedding <=> ${vec}::vector limit ${k}`);
      if (rows.length) return rows as unknown as RuleHit[];
    } catch { /* fall through */ }
  }
  // Full-text backup: any of the question's words (not all), titles weighted above bodies, length-normalised.
  const rows = await db.execute(sql`select ${cols} from gst_rules,
      to_tsquery('english', coalesce(nullif(array_to_string(tsvector_to_array(to_tsvector('english', ${query})), ' | '), ''), 'gst')) q
    where ${inForce}
    order by ts_rank(setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', body), 'B'), q, 1) desc limit ${k}`);
  return rows as unknown as RuleHit[];
}
