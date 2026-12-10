import { sql } from "drizzle-orm";
import { db } from "@/db";
import { embed, embedReady } from "./llm";

export type RuleHit = { code: string; title: string; body: string; sourceName: string; sourceUrl: string; effectiveFrom: string };

/** Finds the rules in force today that best match the question. Vector search, with full-text as a backup. */
export async function findRules(query: string, k = 6): Promise<RuleHit[]> {
  const today = new Date().toISOString().slice(0, 10);
  const cols = sql`code, title, body, source_name as "sourceName", source_url as "sourceUrl", effective_from::text as "effectiveFrom"`;
  const inForce = sql`effective_from <= ${today} and (effective_to is null or effective_to > ${today})`;
  if (embedReady()) {
    try {
      const [v] = await embed([query], "RETRIEVAL_QUERY");
      const vec = `[${v.join(",")}]`;
      const rows = await db.execute(sql`select ${cols} from gst_rules where ${inForce} and embedding is not null
        order by embedding <=> ${vec}::vector limit ${k}`);
      if (rows.length) return rows as unknown as RuleHit[];
    } catch { /* fall through */ }
  }
  // Full-text backup: sanitize tokens to avoid tsquery syntax issues, weight titles above bodies.
  const terms = query.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 2).slice(0, 12);
  const tsQuery = terms.length ? terms.join(" | ") : "gst";
  const rows = await db.execute(sql`select ${cols} from gst_rules,
      to_tsquery('english', coalesce(nullif(array_to_string(tsvector_to_array(to_tsvector('english', ${tsQuery})), ' | '), ''), 'gst')) q
    where ${inForce}
    order by ts_rank(setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', body), 'B'), q, 1) desc limit ${k}`);
  return rows as unknown as RuleHit[];
}
