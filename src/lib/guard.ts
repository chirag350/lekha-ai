import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import { sessionUser } from "./session";

export async function requireOwner() {
  const user = await sessionUser();
  if (!user) redirect("/login");
  if (user.role === "accountant") redirect("/ca");
  if (user.role === "janai_operator") redirect("/janai");
  const business = await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, user.id) });
  if (!business) redirect("/login?setup=1");
  return { user, business };
}

export async function requireAccountant() {
  const user = await sessionUser();
  if (!user) redirect("/login?as=accountant");
  if (user.role !== "accountant") redirect(user.role === "janai_operator" ? "/janai" : "/app");
  return user;
}

/** JanAI Café operators only. They never get an owner's data without that owner's PIN. */
export async function requireOperator() {
  const user = await sessionUser();
  if (!user) redirect("/login");
  if (user.role !== "janai_operator") redirect(user.role === "accountant" ? "/ca" : "/app");
  return user;
}
