import { describe, expect, it } from "vitest";
import type { Outbound } from "@/channels/types";
import { offerCancel } from "@/engine/cancel";
import { KEYWORDS } from "@/engine/i18n";

function fake(step: string | undefined, out: Outbound[]) {
  const ctx = {
    state: step ? { step } : {},
    out,
    t: (k: string) => (k === "b_cancel" ? "Cancel" : k === "b_start_over" ? "Start over" : k === "cancel_hint" ? "Changed your mind?" : k),
    buttons(text: string, buttons: { id: string; title: string }[]) { ctx.out.push({ type: "buttons", text, buttons }); },
  };
  return ctx as unknown as Parameters<typeof offerCancel>[0];
}

describe("Cancel while Lekha waits for an answer", () => {
  it("turns the question into a message with a Cancel button", () => {
    const ctx = fake("eway_km", [{ type: "text", text: "How many km is the trip?" }]);
    offerCancel(ctx);
    expect(ctx.out).toEqual([{ type: "buttons", text: "How many km is the trip?", buttons: [{ id: "cancel", title: "Cancel" }] }]);
  });

  it("adds Cancel next to existing buttons when there is room (WhatsApp allows 3)", () => {
    const ctx = fake("bill_field", [{ type: "buttons", text: "Purchase or sale?", buttons: [{ id: "kind:p", title: "Purchase" }, { id: "kind:s", title: "Sale" }] }]);
    offerCancel(ctx);
    expect((ctx.out[0] as { buttons: unknown[] }).buttons).toHaveLength(3);
    expect(ctx.out).toHaveLength(1);
  });

  it("sends a short follow-up when the message is full or too long for a button message", () => {
    const full = fake("bill_field", [{ type: "buttons", text: "Pick", buttons: [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }] }]);
    offerCancel(full);
    expect(full.out.at(-1)).toEqual({ type: "buttons", text: "Changed your mind?", buttons: [{ id: "cancel", title: "Cancel" }] });
    const long = fake("ask", [{ type: "text", text: "x".repeat(1500) }]);
    offerCancel(long);
    expect(long.out).toHaveLength(2);
    expect(long.out[0].type).toBe("text");
  });

  it("offers Start over (not Cancel) on typed setup questions, not on role or consent buttons", () => {
    const name = fake("biz_name", [{ type: "text", text: "What is your business name?" }]);
    offerCancel(name);
    expect(name.out[0]).toEqual({ type: "buttons", text: "What is your business name?", buttons: [{ id: "setup:restart", title: "Start over" }] });
    const consent = fake("consent", [{ type: "buttons", text: "Agree?", buttons: [{ id: "consent:yes", title: "Yes" }, { id: "consent:no", title: "No" }] }]);
    offerCancel(consent);
    expect((consent.out[0] as { buttons: unknown[] }).buttons).toHaveLength(2);
  });

  it("never puts a Cancel or Start over under a menu", () => {
    const ctx = fake("bill_field", [{ type: "list", text: "What do you want to do?", button: "Menu", sections: [] }]);
    offerCancel(ctx);
    expect(ctx.out).toHaveLength(1);
  });

  it("does nothing outside a question, or on the first setup question", () => {
    for (const step of [undefined, "lang"]) {
      const ctx = fake(step, [{ type: "text", text: "Hi" }]);
      offerCancel(ctx);
      expect(ctx.out).toEqual([{ type: "text", text: "Hi" }]);
    }
  });

  it("recognises cancel words in English, Hindi and Kannada, but not ordinary answers", () => {
    for (const w of ["cancel", "Cancel", "/cancel", "stop", "back", "रद्द करें", "कैंसल", "वापस", "ರದ್ದುಮಾಡಿ", "ಹಿಂದೆ"]) expect(KEYWORDS.cancel.test(w)).toBe(true);
    for (const w of ["120", "Shree Cement", "cancel the cement bill", "1234"]) expect(KEYWORDS.cancel.test(w)).toBe(false);
  });

  it("recognises skip words for the optional GSTIN during setup", () => {
    for (const w of ["skip", "Skip for now", "later", "बाद में", "छोड़ें", "ಆಮೇಲೆ"]) expect(KEYWORDS.skip.test(w)).toBe(true);
    for (const w of ["29AAKFV5512R1ZB", "Vijaya Precision Works"]) expect(KEYWORDS.skip.test(w)).toBe(false);
  });

  it("recognises start-over words", () => {
    for (const w of ["restart", "Start over", "reset", "फिर से शुरू करें", "ಮತ್ತೆ ಶುರು ಮಾಡಿ"]) expect(KEYWORDS.restart.test(w)).toBe(true);
    expect(KEYWORDS.restart.test("restart the truck")).toBe(false);
  });
});
