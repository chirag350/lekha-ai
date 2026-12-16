import { afterEach, describe, expect, it, vi } from "vitest";

const baseEnv = {
  SESSION_SECRET: "test-session-secret-123456",
  DATABASE_URL: "postgres://localhost:5432/test",
  TELEGRAM_BOT_USERNAME: "lekha_test_bot",
  WHATSAPP_TOKEN: "wa-token",
  WHATSAPP_PHONE_NUMBER_ID: "1234567890",
  WHATSAPP_DISPLAY_NUMBER: "919900001111",
};

async function loadLinks(overrides: Record<string, string | undefined>) {
  vi.resetModules();
  const saved = { ...process.env };
  Object.assign(process.env, baseEnv);
  for (const [k, v] of Object.entries(overrides)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return await import("@/lib/links");
  } finally {
    process.env = saved;
  }
}

describe("channel link gating (backend test sandbox vs public UI)", () => {
  afterEach(() => {
    vi.resetModules();
  });

  it("keeps WhatsApp backend enabled while routing public links to Telegram by default", async () => {
    const links = await loadLinks({ WHATSAPP_ENABLED: undefined, WHATSAPP_PUBLIC: undefined });
    expect(links.whatsappOn).toBe(true);
    expect(links.whatsappPublic).toBe(false);
    expect(links.waStart("Hi")).toBeNull();
    expect(links.tgStart()).toBe("https://t.me/lekha_test_bot");
    expect(links.channelLinks("Hi")).toEqual({
      whatsapp: null,
      telegram: "https://t.me/lekha_test_bot",
    });
  });

  it("keeps public UI on Telegram even when WHATSAPP_ENABLED=on is set for test usage", async () => {
    const links = await loadLinks({ WHATSAPP_ENABLED: "on", WHATSAPP_PUBLIC: undefined });
    expect(links.whatsappOn).toBe(true);
    expect(links.whatsappPublic).toBe(false);
    expect(links.waStart("LOGIN 1234")).toBeNull();
  });

  it("disables both backend and public WhatsApp when WHATSAPP_ENABLED=off", async () => {
    const links = await loadLinks({ WHATSAPP_ENABLED: "off", WHATSAPP_PUBLIC: "on" });
    expect(links.whatsappOn).toBe(false);
    expect(links.whatsappPublic).toBe(false);
    expect(links.waStart("Hi")).toBeNull();
  });

  it("exposes public WhatsApp links only when WHATSAPP_PUBLIC=on and backend is enabled", async () => {
    const links = await loadLinks({ WHATSAPP_ENABLED: undefined, WHATSAPP_PUBLIC: "on" });
    expect(links.whatsappOn).toBe(true);
    expect(links.whatsappPublic).toBe(true);
    expect(links.waStart("Hi")).toBe("https://wa.me/919900001111?text=Hi");
  });
});
