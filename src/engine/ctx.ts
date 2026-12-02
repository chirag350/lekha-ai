import { eq } from "drizzle-orm";
import { db, t } from "@/db";
import type { Lang, Channel, AuditRole, VerificationMethod } from "@/db/schema";
import type { Inbound, Outbound, Button } from "@/channels/types";
import { tr, type BotKey } from "./i18n";
import { assistContext } from "@/lib/assist-context";

export type User = typeof t.users.$inferSelect;
export type Business = typeof t.businesses.$inferSelect;
export type State = { step?: string; [k: string]: unknown };

export class Ctx {
  out: Outbound[] = [];
  constructor(
    public user: User,
    public business: Business | null,
    public channel: Channel,
    public inbound: Inbound | null,
    public state: State,
    public viaVoice = false,
  ) {}
  get lang(): Lang { return this.user.lang; }
  t(key: BotKey, vars?: Record<string, string | number>) { return tr(this.lang, key, vars); }
  say(text: string) { this.out.push({ type: "text", text }); }
  sayKey(key: BotKey, vars?: Record<string, string | number>) { this.say(this.t(key, vars)); }
  buttons(text: string, buttons: Button[]) { this.out.push({ type: "buttons", text, buttons }); }
  push(m: Outbound) { this.out.push(m); }
  async setState(s: State) {
    this.state = s;
    await db.insert(t.conversations).values({ userId: this.user.id, state: s, updatedAt: new Date() })
      .onConflictDoUpdate({ target: t.conversations.userId, set: { state: s, updatedAt: new Date() } });
  }
  async clearState() { await this.setState({}); }
  async refreshBusiness() {
    this.business = (await db.query.businesses.findFirst({ where: eq(t.businesses.ownerId, this.user.id) })) ?? null;
    return this.business;
  }
}

export type AuditOpts = { role?: AuditRole; verification?: VerificationMethod; onBehalfOf?: string | null; verifiedAt?: Date | null };

/**
 * Appends one row to the audit log (it can never be edited). The actor's role is looked up when not given;
 * verification stays "none" unless the caller says how the person was verified.
 */
export async function audit(
  businessId: string | null, actorId: string | null, action: string, meta: Record<string, unknown> = {}, opts: AuditOpts = {},
) {
  // A JanAI Café operator acting for a PIN-verified owner: the operator is the actor, the owner is on whose behalf.
  const assisted = assistContext.getStore();
  if (assisted) {
    actorId = assisted.operatorId;
    opts = { ...opts, role: "janai_operator", verification: "owner_pin", onBehalfOf: assisted.ownerId, verifiedAt: assisted.verifiedAt };
    meta = { ...meta, businessId: businessId ?? assisted.businessId };
    businessId = businessId ?? assisted.businessId;
  }
  try {
    let role = opts.role;
    if (!role) role = actorId ? (await db.query.users.findFirst({ where: eq(t.users.id, actorId), columns: { role: true } }))?.role ?? "system" : "system";
    await db.insert(t.auditLog).values({
      businessId, actorId, action, meta, actorRole: role, verificationMethod: opts.verification ?? "none",
      onBehalfOf: opts.onBehalfOf ?? null, verifiedAt: opts.verifiedAt ?? null,
    });
  } catch (e) { console.error("audit", e); }
}
