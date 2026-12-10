import { describe, it, expect, vi } from "vitest";

vi.hoisted(() => {
  process.env.SESSION_SECRET ??= "test-session-secret-123456";
  process.env.DATABASE_URL ??= "postgres://localhost:5432/test";
});
import { parseUpdate } from "@/channels/telegram";
import { parseWebhook } from "@/channels/whatsapp";
import { KEYWORDS, suggestionFor, tr } from "@/engine/i18n";
import { showMenu } from "@/engine/menus";
import { Ctx } from "@/engine/ctx";
import type { Lang } from "@/db/schema";

function ctxFor(role: "owner" | "accountant", lang: Lang) {
  return new Ctx({
    id: "u1", phone: null, telegramChatId: "1", name: "Test", lang, role,
    voiceReplies: "mirror", consentAt: new Date(), pinHash: null, lastChannel: "telegram",
    lastInboundAt: new Date(), referralCode: null, createdAt: new Date(),
  }, null, "telegram", null, {});
}

describe("channels: Telegram & WhatsApp inbound parsing", () => {
  it("parses Telegram /start, text, photo, document, voice, contact, and button callback", () => {
    expect(parseUpdate({ update_id: 1, message: { message_id: 1, chat: { id: 99 }, text: "/start ref_DEMO" } }))
      .toMatchObject({ channel: "telegram", kind: "text", text: "hi", startParam: "ref_DEMO" });
    expect(parseUpdate({ update_id: 2, message: { message_id: 2, chat: { id: 99 }, text: "/menu" } }))
      .toMatchObject({ kind: "text", text: "menu" });
    expect(parseUpdate({ update_id: 3, message: { message_id: 3, chat: { id: 99 }, photo: [{ file_id: "sm" }, { file_id: "lg" }] } }))
      .toMatchObject({ kind: "image", media: { id: "lg" } });
    expect(parseUpdate({ update_id: 4, message: { message_id: 4, chat: { id: 99 }, document: { file_id: "doc1", mime_type: "application/pdf", file_name: "bill.pdf" } } }))
      .toMatchObject({ kind: "document", media: { id: "doc1", mime: "application/pdf" } });
    expect(parseUpdate({ update_id: 5, message: { message_id: 5, chat: { id: 99 }, voice: { file_id: "v1", mime_type: "audio/ogg" } } }))
      .toMatchObject({ kind: "audio", media: { id: "v1" } });
    expect(parseUpdate({ update_id: 6, message: { message_id: 6, chat: { id: 99 }, contact: { phone_number: "+91 98765 43210" } } }))
      .toMatchObject({ kind: "contact", contactPhone: "919876543210" });
    expect(parseUpdate({ update_id: 7, callback_query: { id: "cb1", data: "menu:compliance", message: { message_id: 7, chat: { id: 99 } }, from: { first_name: "A" } } }))
      .toMatchObject({ kind: "button", buttonId: "menu:compliance" });
  });

  it("parses WhatsApp text, LOGIN code, START referral, ACCOUNTANT invite, media, and button replies", () => {
    const wrap = (messages: unknown[]) => ({ entry: [{ changes: [{ value: { messages, contacts: [{ profile: { name: "Ravi" } }] } }] }] });
    const res = parseWebhook(wrap([
      { id: "m1", from: "919900001111", type: "text", text: { body: "LOGIN 1234" } },
      { id: "m2", from: "919900001111", type: "text", text: { body: "START ABC123" } },
      { id: "m3", from: "919900001111", type: "text", text: { body: "ACCOUNTANT tok_abc123" } },
      { id: "m4", from: "919900001111", type: "interactive", interactive: { type: "list_reply", list_reply: { id: "menu:compliance" } } },
    ]));
    expect(res.map((r) => [r.startParam, r.buttonId])).toEqual([
      ["login_1234", undefined],
      ["ref_ABC123", undefined],
      ["acc_tok_abc123", undefined],
      [undefined, "menu:compliance"],
    ]);
  });
});

describe("bot menus & multilingual keywords", () => {
  it("owner main menu, owner more menu, and accountant menu stay within WhatsApp limits (<=10 rows, <=24 char titles)", () => {
    for (const lang of ["en", "hi", "kn"] as const) {
      for (const [role, more] of [["owner", false], ["owner", true], ["accountant", false]] as const) {
        const ctx = ctxFor(role, lang);
        showMenu(ctx, more);
        const list = ctx.out[0];
        expect(list?.type).toBe("list");
        if (list?.type === "list") {
          const rows = list.sections.flatMap((s) => s.rows);
          expect(rows.length).toBeLessThanOrEqual(10);
          for (const row of rows) {
            expect(row.title.length, `${lang}.${role}.${row.id}`).toBeGreaterThan(0);
            expect(row.title.length, `${lang}.${role}.${row.id}: ${row.title}`).toBeLessThanOrEqual(24);
          }
          if (role === "owner" && !more) {
            expect(rows.map((r) => r.id)).toContain("menu:compliance");
            expect(rows.map((r) => r.id)).toContain("menu:inbox");
          }
        }
      }
    }
  });

  it("matches compliance, inbox, menu, cancel, delete, and find keywords in en, hi, kn", () => {
    expect(KEYWORDS.compliance.test("compliance")).toBe(true);
    expect(KEYWORDS.compliance.test("अनुपालन")).toBe(true);
    expect(KEYWORDS.compliance.test("ಅನುಸರಣೆ")).toBe(true);
    expect(KEYWORDS.inbox.test("inbox")).toBe(true);
    expect(KEYWORDS.cancel.test("रद्द")).toBe(true);
    expect(KEYWORDS.delete.test("ಅಳಿಸಿ")).toBe(true);
    expect("find cement bill".match(KEYWORDS.find)?.[2]).toBe("cement bill");
    expect(suggestionFor("How much tax do I pay this month?")).toBe("return");
    expect(suggestionFor("Which suppliers have not filed?")).toBe("credit");
  });

  it("all bot languages translate regulator fallback without mentioning accountant", () => {
    for (const lang of ["en", "hi", "kn"] as const) {
      const msg = tr(lang, "not_sure_regulator", { portal: "FoSCoS (FSSAI)", url: "https://foscos.fssai.gov.in/" });
      expect(msg).toContain("foscos.fssai.gov.in");
      expect(msg.toLowerCase()).not.toContain("accountant");
      expect(msg).not.toContain("अकाउंटेंट");
      expect(msg).not.toContain("ಅಕೌಂಟೆಂಟ್");
    }
  });
});
