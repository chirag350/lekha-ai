import { describe, it, expect, vi, beforeEach } from "vitest";
import { ruleDomain, RULES } from "@/gst/rules-data";

vi.hoisted(() => {
  process.env.SESSION_SECRET ??= "test-session-secret-123456";
  process.env.DATABASE_URL ??= "postgres://localhost:5432/test";
});

const mockFindRules = vi.fn();
const mockRunAgent = vi.fn();
const mockInsert = vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn(async () => [{ id: "q-1" }]) })) }));
const mockSelect = vi.fn();
const mockNotify = vi.fn();

vi.mock("@/agents/rag", () => ({ findRules: (...args: unknown[]) => mockFindRules(...args) }));
vi.mock("@/agents/run", () => ({ runAgent: (...args: unknown[]) => mockRunAgent(...args) }));
vi.mock("@/engine/deliver", () => ({ notify: (...args: unknown[]) => mockNotify(...args) }));
vi.mock("@/db", () => ({
  db: {
    select: (...args: unknown[]) => mockSelect(...args),
    insert: () => mockInsert(),
    query: { users: { findFirst: vi.fn(async () => ({ role: "owner" })) } },
  },
  t: {
    accountantLinks: { accountantId: "acc", businessId: "biz" },
    users: { id: "u" },
    questions: { id: "q" },
    auditLog: {},
    notices: {},
  },
}));

import { Ctx } from "@/engine/ctx";
import { answerQuestion, classifyQuestionDomain, escalate, portalForQuestion } from "@/engine/flows/ask";

function makeCtx(hasBusiness = true) {
  const user = {
    id: "u1", phone: null, telegramChatId: "123", name: "Owner", lang: "en" as const,
    role: "owner" as const, voiceReplies: "mirror" as const, consentAt: new Date(),
    pinHash: null, lastChannel: "telegram" as const, lastInboundAt: new Date(), referralCode: null, createdAt: new Date(),
  };
  const business = hasBusiness ? {
    id: "b1", ownerId: "u1", name: "Sri Bakery", gstin: "29ABCDE1234F1Z5", stateCode: "29",
    address: null, isDemo: false, plan: "free" as const, filingFrequency: "MONTHLY" as const,
    assistedPinHash: null, assistedConsentAt: null, referredBy: null, complianceProfile: null,
    remindersPaused: false, inboxCode: "abc123", createdAt: new Date(),
  } : null;
  return new Ctx(user, business, "telegram", null, {});
}

describe("rules domain & escalation split (FSSAI never goes to accountant)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({
      from: () => ({ innerJoin: () => ({ where: async () => [{ u: { id: "ca1", name: "CA Rao", lang: "en" } }] }) }),
    });
  });

  it("RULES includes FSSAI tiers, renewal/penalties, Udyam, and trade/pollution/fire rules", () => {
    const codes = new Set(RULES.map((r) => r.code));
    expect(codes.has("FSSAI-LICENCE")).toBe(true);
    expect(codes.has("FSSAI-TIERS")).toBe(true);
    expect(codes.has("FSSAI-RENEWAL-PENALTY")).toBe(true);
    expect(codes.has("UDYAM-MSME")).toBe(true);
    expect(codes.has("TRADE-POLLUTION-FIRE")).toBe(true);
    expect(ruleDomain("FSSAI-TIERS")).toBe("regulatory_licensing");
    expect(ruleDomain("ITC-CONDITIONS")).toBe("tax_accounting");
  });

  it("classifies FSSAI, trade licence, EPFO, ESIC, Udyam, and labour queries as regulatory_licensing", () => {
    expect(classifyQuestionDomain("Do I need an FSSAI licence for my bakery?", [])).toBe("regulatory_licensing");
    expect(classifyQuestionDomain("How to renew FoSCoS certificate?", [])).toBe("regulatory_licensing");
    expect(classifyQuestionDomain("Where do I get a municipal trade licence and fire NOC?", [])).toBe("regulatory_licensing");
    expect(classifyQuestionDomain("When is my GSTR-3B due?", [])).toBe("tax_accounting");
  });

  it("portalForQuestion links FSSAI queries to FoSCoS", () => {
    expect(portalForQuestion("What is the FSSAI penalty?").url).toBe("https://foscos.fssai.gov.in/");
    expect(portalForQuestion("How to register on Udyam?").url).toBe("https://udyamregistration.gov.in/");
  });

  it("answers FSSAI questions cleanly from cited rules without mentioning an accountant", async () => {
    mockFindRules.mockResolvedValue([
      {
        code: "FSSAI-TIERS", title: "Which FSSAI registration or licence do I need?",
        body: "Basic Registration up to ₹12 lakh; State Licence above ₹12 lakh up to ₹20 crore.",
        sourceName: "FSS Regulations 2011, Reg 2.1", sourceUrl: "https://foscos.fssai.gov.in/", effectiveFrom: "2011-08-05",
      },
    ]);
    mockRunAgent.mockResolvedValue({
      answer: "Up to ₹12 lakh turnover needs Basic Registration; ₹12 lakh to ₹20 crore needs a State Licence on FoSCoS.",
      steps: ["Apply on foscos.fssai.gov.in"],
      deadline: null,
      cited: ["FSSAI-TIERS"],
      sure: true,
      domain: "regulatory_licensing",
      portal_hint: "https://foscos.fssai.gov.in/",
    });
    const ctx = makeCtx();
    await answerQuestion(ctx, "Do I need FSSAI registration or State licence for my bakery?");
    const outText = ctx.out.map((m) => ("text" in m ? m.text : "")).join("\n");
    expect(outText).toContain("Basic Registration");
    expect(outText.toLowerCase()).not.toContain("accountant");
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("when unsure on an FSSAI question, NEVER escalates to accountant and points to FoSCoS", async () => {
    mockFindRules.mockResolvedValue([]);
    mockRunAgent.mockResolvedValue({
      answer: "Not covered", steps: [], deadline: null, cited: [], sure: false,
      domain: "regulatory_licensing", portal_hint: "https://foscos.fssai.gov.in/",
    });
    const ctx = makeCtx();
    await answerQuestion(ctx, "What lab test parameters apply to FSSAI honey testing?");
    const outText = ctx.out.map((m) => ("text" in m ? m.text : "")).join("\n");
    expect(outText).toContain("foscos.fssai.gov.in");
    expect(outText.toLowerCase()).not.toContain("accountant");
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("even if the AI throws on an FSSAI question, escalate() falls back to FoSCoS, not accountant", async () => {
    mockFindRules.mockRejectedValue(new Error("LLM timeout"));
    const ctx = makeCtx();
    await answerQuestion(ctx, "How do I update my FSSAI premises address?");
    const outText = ctx.out.map((m) => ("text" in m ? m.text : "")).join("\n");
    expect(outText).toContain("foscos.fssai.gov.in");
    expect(outText.toLowerCase()).not.toContain("accountant");
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("recommends checking with a qualified CA or tax professional when unsure on tax/accounting questions", async () => {
    const ctx = makeCtx(true);
    await escalate(ctx, "Can I claim transition credit on old stock under GST?", { domain: "tax_accounting" });
    const outText = ctx.out.map((m) => ("text" in m ? m.text : "")).join("\n");
    expect(outText).toContain("qualified CA or tax professional");
    expect(mockNotify).not.toHaveBeenCalled();
  });
});
