/**
 * Syncs the Lekha.ai agents in Lyzr Studio with src/agents/defs.ts. An agent whose ID is already in .env.local is
 * updated in place (instructions, model); a missing one is created and its ID written to .env.local.
 * Safe to re-run after changing prompts or LYZR_MODEL. Run: pnpm lyzr:setup
 */
import { config } from "dotenv";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
// Agent IDs live in .env.local, or in .env when that is the only env file.
const ENV_FILE = existsSync(".env.local") || !existsSync(".env") ? ".env.local" : ".env";
config({ path: ENV_FILE });

async function main() {
  const { agents } = await import("@/agents/defs");
  const key = process.env.LYZR_API_KEY;
  if (!key) throw new Error(`Set LYZR_API_KEY in ${ENV_FILE} first`);
  const base = process.env.LYZR_BASE_URL ?? "https://agent-prod.studio.lyzr.ai";
  let envFile = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, "utf8") : "";

  for (const [name, def] of Object.entries(agents)) {
    const body = {
      name: def.name,
      description: def.role,
      agent_role: def.role,
      agent_goal: "Help Indian small businesses with GST and their other compliance accurately, in simple words, never inventing facts.",
      agent_instructions: def.instructions,
      provider_id: process.env.LYZR_PROVIDER_ID ?? "openai",
      model: process.env.LYZR_MODEL ?? "openai/gpt-6-luna",
      llm_credential_id: process.env.LYZR_CREDENTIAL_ID ?? "lyzr_openai",
      // An agent can pin its own model (the Reader does).
      ...("lyzr" in def ? def.lyzr : {}),
      temperature: 0.2,
      top_p: 0.9,
      features: [],
      tools: [],
      response_format: { type: "json_object" },
      store_messages: false,
    };
    const headers = { "content-type": "application/json", "x-api-key": key };
    const existing = process.env[def.env];
    if (existing) {
      const put = await fetch(`${base}/v3/agents/${existing}`, { method: "PUT", headers, body: JSON.stringify(body) });
      if (put.ok) { console.log(`↻ ${def.name}: ${existing} (updated)`); continue; }
      if (put.status !== 404) { console.error(`✗ ${name}: update ${put.status} ${(await put.text()).slice(0, 300)}`); continue; }
      console.log(`  ${def.name}: ${existing} no longer exists, creating a new one`);
    }
    const res = await fetch(`${base}/v3/agents/`, { method: "POST", headers, body: JSON.stringify(body) });
    const text = await res.text();
    if (!res.ok) { console.error(`✗ ${name}: ${res.status} ${text.slice(0, 300)}`); continue; }
    const { agent_id } = JSON.parse(text) as { agent_id: string };
    const line = `${def.env}=${agent_id}`;
    envFile = new RegExp(`^${def.env}=.*$`, "m").test(envFile) ? envFile.replace(new RegExp(`^${def.env}=.*$`, "m"), line) : `${envFile}\n${line}`;
    console.log(`✓ ${def.name}: ${agent_id}`);
  }
  writeFileSync(ENV_FILE, envFile);
  console.log(`Agent IDs saved to ${ENV_FILE}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
