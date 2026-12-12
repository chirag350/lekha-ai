import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { sessionUser } from "./session";

const loadOwner = cache(async () => {
  const user = await sessionUser();
  if (!user) return { status: "no_user" as const };
  if (user.role === "janai_operator") return { status: "operator" as const };
  const business = await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, user.id) });
  if (!business) return { status: "no_business" as const };
  return { status: "ok" as const, user, business };
});

export async function requireOwner() {
  const res = await loadOwner();
  if (res.status === "no_user") redirect("/login");
  if (res.status === "operator") redirect("/janai");
  if (res.status === "no_business") redirect("/login?setup=1");
  return { user: res.user, business: res.business };
}

const loadOperator = cache(async () => sessionUser());

/** JanAI Café operators only. They never get an owner's data without that owner's PIN. */
export async function requireOperator() {
  const user = await loadOperator();
  if (!user) redirect("/login");
  if (user.role !== "janai_operator") redirect("/app");
  return user;
}
