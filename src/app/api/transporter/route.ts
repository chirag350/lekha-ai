import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { findToken } from "@/lib/tokens";
import { normalizeVehicle } from "@/gst/eway";
import { vehicleAdded } from "@/engine/flows/eway";
import { audit } from "@/engine/ctx";

export async function POST(req: Request) {
  const { token, vehicle, name } = (await req.json()) as { token?: string; vehicle?: string; name?: string };
  // The landing page's demo driver link: same vehicle-number check, nothing written.
  if (token === "demo") {
    const v = normalizeVehicle(vehicle ?? "");
    return v ? Response.json({ ok: true, vehicle: v, demo: true }) : Response.json({ error: "bad_vehicle" }, { status: 400 });
  }
  const tok = await findToken("transporter", token ?? "");
  if (!tok?.refId) return Response.json({ error: "expired" }, { status: 410 });
  const v = normalizeVehicle(vehicle ?? "");
  if (!v) return Response.json({ error: "bad_vehicle" }, { status: 400 });
  await db.update(t.ewayBills).set({ vehicleNo: v, transporterName: name?.slice(0, 80) ?? null, status: "ready" }).where(eq(t.ewayBills.id, tok.refId));
  await audit(tok.businessId, null, "eway.vehicle_added", { ewayId: tok.refId, vehicle: v }, { role: "transporter", verification: "signed_link" });
  await vehicleAdded(tok.refId);
  return Response.json({ ok: true, vehicle: v });
}
