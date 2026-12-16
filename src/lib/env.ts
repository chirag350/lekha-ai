import { z } from "zod";

const opt = z.string().optional().transform((v) => (v ? v : undefined));

const schema = z.object({
  APP_URL: z.string().default("http://localhost:3000"),
  SESSION_SECRET: z.string().min(16),
  DATABASE_URL: z.string(),
  SUPABASE_URL: opt,
  SUPABASE_SERVICE_ROLE_KEY: opt,
  SUPABASE_BUCKET: z.string().default("bills"),
  /** OpenAI-v1-compatible server (e.g. https://api.openai.com/v1, https://openrouter.ai/api/v1). When set, it replaces Gemini. */
  LLM_BASE_URL: opt,
  LLM_API_KEY: opt,
  LLM_MODEL: opt,
  /** Reading bills/notices from photos and PDFs. Must accept images. Defaults to LLM_MODEL. */
  LLM_VISION_MODEL: opt,
  /** Notice reply drafts (must not invent numbers). Defaults to LLM_MODEL. */
  LLM_DRAFT_MODEL: opt,
  /** Comma-separated; tried in order if the main model is overloaded, missing or too slow. */
  LLM_FALLBACK_MODEL: opt,
  /** Must give 768-dim vectors (via the `dimensions` parameter). Unset = full-text search only. Changing it needs `pnpm rules:seed`. */
  LLM_EMBED_MODEL: opt,
  /** How structured output is asked for: json_schema (OpenAI, OpenRouter, vLLM, Ollama), json_object, or none. */
  LLM_JSON_MODE: z.enum(["json_schema", "json_object", "none"]).default("json_schema"),
  LLM_TIMEOUT_MS: z.coerce.number().default(25000),
  GEMINI_API_KEY: opt,
  /** Fallback model for the 7 agents (router, intake, rules, noticeTriage, inbox, reader, verifier) when Lyzr is not used. */
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  /** Reading bills/notices from photos and PDFs, and the second cross-check pass. Defaults to GEMINI_MODEL. */
  GEMINI_VISION_MODEL: opt,
  /** Comma-separated; tried in order if the main model is overloaded, retired or too slow. */
  GEMINI_FALLBACK_MODEL: opt,
  /** Time limit per Gemini call, in ms. */
  GEMINI_TIMEOUT_MS: z.coerce.number().default(25000),
  /** 768-dim embeddings for the rule library and bill search. Changing it needs `pnpm rules:seed` (vectors differ per model). */
  GEMINI_EMBED_MODEL: z.string().default("gemini-embedding-001"),
  LYZR_API_KEY: opt,
  LYZR_BASE_URL: z.string().default("https://agent-prod.studio.lyzr.ai"),
  LYZR_AGENT_ROUTER: opt,
  LYZR_AGENT_INTAKE: opt,
  LYZR_AGENT_RULES: opt,
  LYZR_AGENT_NOTICE: opt,
  /** Reads bill/notice photos (PDFs go to the LLM directly). */
  LYZR_AGENT_READER: opt,
  /** Reads mail forwarded to the compliance inbox. */
  LYZR_AGENT_INBOX: opt,
  /** Second pass that cross-checks the Reader's key fields against the photo. */
  LYZR_AGENT_VERIFIER: opt,
  /** Compliance inbox: the address businesses forward mail to, and the IMAP mailbox behind it. */
  INBOX_ADDRESS: z.string().default("hi@lekhaai.xyz"),
  INBOX_IMAP_HOST: opt,
  INBOX_IMAP_PORT: z.coerce.number().default(993),
  /** "off" for plain IMAP with STARTTLS (port 143). TLS by default. */
  INBOX_IMAP_TLS: opt,
  INBOX_IMAP_USER: opt,
  INBOX_IMAP_PASSWORD: opt,
  INBOX_IMAP_MAILBOX: z.string().default("INBOX"),
  /** "on" when the mail provider delivers hi+CODE@ to hi@ (plus addressing): each business then gets its own address. */
  INBOX_PLUS_ADDRESSING: opt,
  SARVAM_API_KEY: opt,
  SARVAM_STT_MODEL: z.string().default("saaras:v4"),
  SARVAM_TTS_MODEL: z.string().default("bulbul:v4-flash"),
  /** "off" disables the WhatsApp backend webhook/delivery; otherwise enabled when Meta credentials are present (or "on"). */
  WHATSAPP_ENABLED: opt,
  /** "on" shows WhatsApp as the public entry point in the UI; leave unset while in Meta sandbox so public traffic uses Telegram. */
  WHATSAPP_PUBLIC: opt,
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
