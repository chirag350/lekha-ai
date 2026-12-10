import { describe, it, expect } from "vitest";
import botEn from "@/i18n/messages/bot.en.json";
import botHi from "@/i18n/messages/bot.hi.json";
import botKn from "@/i18n/messages/bot.kn.json";
import webEn from "@/i18n/messages/web.en.json";
import webHi from "@/i18n/messages/web.hi.json";
import webKn from "@/i18n/messages/web.kn.json";

function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out[key] = v;
    else if (v && typeof v === "object") Object.assign(out, flatten(v as Record<string, unknown>, key));
  }
  return out;
}

const placeholders = (s: string) => {
  // Ignore ICU plural inner tokens like {count, plural, one {...}} by reading top-level {var} names.
  const out = new Set<string>();
  let depth = 0, buf = "";
  for (const ch of s) {
    if (ch === "{") { if (depth === 0) buf = ""; depth++; }
    else if (ch === "}") { depth--; if (depth === 0 && buf) out.add(buf.split(",")[0].trim()); }
    else if (depth === 1) buf += ch;
  }
  return [...out].sort();
};

describe("i18n key & placeholder parity", () => {
  it("bot.{en,hi,kn}.json have identical keys and placeholders", () => {
    const enKeys = Object.keys(botEn).sort();
    expect(Object.keys(botHi).sort()).toEqual(enKeys);
    expect(Object.keys(botKn).sort()).toEqual(enKeys);
    for (const k of enKeys) {
      const p = placeholders((botEn as Record<string, string>)[k]);
      expect(placeholders((botHi as Record<string, string>)[k]), `bot.hi.${k}`).toEqual(p);
      expect(placeholders((botKn as Record<string, string>)[k]), `bot.kn.${k}`).toEqual(p);
    }
  });

  it("web.{en,hi,kn}.json have identical nested keys and placeholders", () => {
    const en = flatten(webEn as Record<string, unknown>);
    const hi = flatten(webHi as Record<string, unknown>);
    const kn = flatten(webKn as Record<string, unknown>);
    const keys = Object.keys(en).sort();
    expect(Object.keys(hi).sort()).toEqual(keys);
    expect(Object.keys(kn).sort()).toEqual(keys);
    for (const k of keys) {
      expect(placeholders(hi[k]), `web.hi.${k}`).toEqual(placeholders(en[k]));
      expect(placeholders(kn[k]), `web.kn.${k}`).toEqual(placeholders(en[k]));
    }
  });
});
