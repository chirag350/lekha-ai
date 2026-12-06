import { sessionUser, businessFor } from "@/lib/session";
import { getFile } from "@/lib/storage";

const MIME: Record<string, string> = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", zip: "application/zip", mp3: "audio/mpeg" };

/** Serves a stored file only to someone allowed to see its Business (or its own uploads/voice). */
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const user = await sessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const parts = (await ctx.params).key;
  const key = parts.join("/");
  const [kind, owner] = parts;
  let ok = false;
  if (kind === "bills" || kind === "returns" || kind === "mail") ok = !!(await businessFor(user, owner)) && (await businessFor(user, owner))!.id === owner;
  else if (kind === "uploads" || kind === "voice" || kind === "qr" || kind === "exports") ok = owner === user.id;
  if (!ok) return new Response("Not found", { status: 404 });
  try {
    const bytes = await getFile(key);
    return new Response(new Uint8Array(bytes), { headers: { "content-type": MIME[key.split(".").pop() ?? ""] ?? "application/octet-stream", "cache-control": "private, max-age=300" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
