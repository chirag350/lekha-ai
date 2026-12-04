import { getLive } from "@/lib/live";

/** Polled by /live every few seconds. Public: holds no names, numbers or message text. */
export async function GET() {
  return Response.json(await getLive(), { headers: { "cache-control": "no-store" } });
}
