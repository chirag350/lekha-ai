import type { Ctx } from "./ctx";

export function showMenu(ctx: Ctx, more = false) {
  const r = (id: string, k: Parameters<Ctx["t"]>[0], d?: Parameters<Ctx["t"]>[0]) => ({ id: `menu:${id}`, title: ctx.t(k), description: d ? ctx.t(d) : undefined });
  if (ctx.user.role === "accountant") {
    ctx.push({ type: "list", text: ctx.t("menu_title"), button: ctx.t("menu_button"), sections: [{ title: ctx.t("menu_section_main"), rows: [
      r("clients", "m_clients", "m_clients_d"), r("refer", "m_refer", "m_refer_d"), r("earnings", "m_earnings", "m_earnings_d"),
      r("ask", "m_ask", "m_ask_d"), r("web", "m_web", "m_web_d"), r("lang", "m_lang"),
    ] }] });
    return;
  }
  if (more) {
    ctx.push({ type: "list", text: ctx.t("menu_title"), button: ctx.t("menu_button"), sections: [{ title: ctx.t("menu_section_more"), rows: [
      r("sale", "m_sale", "m_sale_d"), r("2b", "m_2b", "m_2b_d"), r("lang", "m_lang"), r("gstin", "field_partyGstin"), r("filing", "m_filing"),
      r("accountant", "m_accountant"), r("voice", "m_voice"), r("upgrade", "b_upgrade"), r("export", "m_export"), r("delete", "m_delete"),
    ] }] });
    return;
  }
  ctx.push({ type: "list", text: ctx.t("menu_title"), button: ctx.t("menu_button"), sections: [{ title: ctx.t("menu_section_main"), rows: [
    r("compliance", "m_compliance", "m_compliance_d"), r("inbox", "m_inbox", "m_inbox_d"),
    r("bill", "m_bill", "m_bill_d"), r("ask", "m_ask", "m_ask_d"), r("credit", "m_credit", "m_credit_d"),
    r("trucks", "m_trucks", "m_trucks_d"), r("return", "m_return", "m_return_d"),
    r("notice", "m_notice", "m_notice_d"), r("web", "m_web", "m_web_d"), r("more", "m_more", "m_more_d"),
  ] }] });
}
