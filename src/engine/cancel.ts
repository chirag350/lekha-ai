import type { Ctx } from "./ctx";

/** Steps where Lekha waits for a typed answer. Setup (language, consent, business name) is not here: it can't be skipped. */
export const INPUT_STEPS = new Set([
  "bill_field", "set_pin", "confirm_pin", "enter_pin", "eway_km", "eway_ext_km", "cn_partial", "pay_amount", "blocked_reason",
  "ask", "sale", "set_gstin", "notice_wait", "g2b_wait",
]);

/** Typed setup questions: these offer "Start over" instead of Cancel (setup can't be skipped). Role and consent are buttons already. */
export const SETUP_STEPS = new Set(["biz_name", "biz_gstin", "acc_name"]);

/**
 * While Lekha is waiting for an answer, her question carries a way back: Cancel during normal use, Start over during setup.
 * WhatsApp allows 3 buttons and 1024 characters on a button message; anything bigger gets a short follow-up instead.
 */
export function offerCancel(ctx: Pick<Ctx, "state" | "out" | "t" | "buttons">) {
  const step = ctx.state.step ?? "";
  const way = INPUT_STEPS.has(step) ? { id: "cancel", title: ctx.t("b_cancel") }
    : SETUP_STEPS.has(step) ? { id: "setup:restart", title: ctx.t("b_start_over") } : null;
  if (!way) return;
  const last = ctx.out.at(-1);
  // Only a question gets the button: never a menu, and never a reply with nothing in it to answer.
  if (!last || last.type === "list") return;
  if (last.type === "buttons" && last.buttons.some((b) => b.id === way.id)) return;
  if (last?.type === "text" && last.text.length <= 1000) { ctx.out[ctx.out.length - 1] = { type: "buttons", text: last.text, buttons: [way] }; return; }
  if (last?.type === "buttons" && last.buttons.length < 3 && last.text.length <= 1000) { last.buttons.push(way); return; }
  ctx.buttons(ctx.t("cancel_hint"), [way]);
}
