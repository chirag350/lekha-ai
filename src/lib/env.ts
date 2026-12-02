import { z } from "zod";

const opt = z.string().optional().transform((v) => (v ? v : undefined));

const schema = z.object({
  APP_URL: z.string().default("http://localhost:3000"),
  SESSION_SECRET: z.string().min(16),
  DATABASE_URL: z.string(),
  SUPABASE_URL: opt,
  SUPABASE_SERVICE_ROLE_KEY: opt,
  SUPABASE_BUCKET: z.string().default("bills"),
  GEMINI_API_KEY: opt,
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  GEMINI_EMBED_MODEL: z.string().default("gemini-embedding-001"),
  LYZR_API_KEY: opt,
  LYZR_BASE_URL: z.string().default("https://agent-prod.studio.lyzr.ai"),
  LYZR_AGENT_ROUTER: opt,
  LYZR_AGENT_INTAKE: opt,
  LYZR_AGENT_CREDIT_GUARD: opt,
  LYZR_AGENT_TRUCK_SHIELD: opt,
  LYZR_AGENT_RETURN: opt,
  LYZR_AGENT_RULES: opt,
  LYZR_AGENT_NOTICE: opt,
  SARVAM_API_KEY: opt,
  WHATSAPP_TOKEN: opt,
  WHATSAPP_PHONE_NUMBER_ID: opt,
  WHATSAPP_VERIFY_TOKEN: opt,
  WHATSAPP_APP_SECRET: opt,
  WHATSAPP_DISPLAY_NUMBER: opt,
  WHATSAPP_GRAPH_VERSION: z.string().default("v23.0"),
  TELEGRAM_BOT_TOKEN: opt,
  TELEGRAM_WEBHOOK_SECRET: opt,
  TELEGRAM_BOT_USERNAME: opt,
  QSTASH_TOKEN: opt,
  QSTASH_CURRENT_SIGNING_KEY: opt,
  QSTASH_NEXT_SIGNING_KEY: opt,
  CRON_SECRET: opt,
  /** "on" shows the failure-recovery demo controls on /mock-portal to everyone (otherwise demo sessions only). */
  DEMO_CONTROLS: opt,
});

export const env = schema.parse(process.env);
