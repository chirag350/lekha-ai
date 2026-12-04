import { sql } from "drizzle-orm";
import { db } from "@/db";

export type LiveRow = { id: string; channel: string; kind: string; lang: string; tag: string; at: string; replySecs: number | null };
export type LiveStats = { messages: number; people: number; bills: number; medianReplySecs: number | null };
export type Live = { rows: LiveRow[]; stats: LiveStats; now: string };

/**
 * What /live shows: the latest incoming messages from every channel and today's totals (India time).
 * Only the kind of message, the channel, the language and a 4-letter tag per person. Never names, numbers or text.
 * Reply time = first message Lekha sent that person after it, if within 5 minutes.
 */
export async function getLive(): Promise<Live> {
  const reply = sql`(select extract(epoch from (min(o.created_at) - m.created_at)) from chat_messages o
    where o.user_id = m.user_id and o.direction = 'out' and o.created_at > m.created_at and o.created_at < m.created_at + interval '5 minutes')`;
  const rows = (await db.execute(sql`
    select m.id, m.channel, coalesce(m.body->>'kind', 'text') as kind, u.lang, upper(substr(md5(u.id::text), 1, 4)) as tag,
      m.created_at as at, ${reply} as "replySecs"
    from chat_messages m join users u on u.id = m.user_id
    where m.direction = 'in'
    order by m.created_at desc limit 30`)) as unknown as (Omit<LiveRow, "at" | "replySecs"> & { at: Date | string; replySecs: string | number | null })[];

  const [s] = (await db.execute(sql`
    with today as (
      select m.*, ${reply} as secs from chat_messages m
      where m.direction = 'in' and m.created_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')
    )
    select count(*)::int as messages, count(distinct user_id)::int as people,
      count(*) filter (where body->>'kind' in ('image', 'document'))::int as bills,
      percentile_cont(0.5) within group (order by secs) as median
    from today`)) as unknown as { messages: number; people: number; bills: number; median: string | number | null }[];

  const num = (v: string | number | null) => (v == null ? null : Math.round(Number(v) * 10) / 10);
  return {
    rows: rows.map((r) => ({ ...r, at: new Date(r.at).toISOString(), replySecs: num(r.replySecs) })),
    stats: { messages: s.messages, people: s.people, bills: s.bills, medianReplySecs: num(s.median) },
    now: new Date().toISOString(),
  };
}
