/**
 * Creates (or re-creates) the seven Lekha.ai agents in Lyzr Studio from src/agents/defs.ts
 * and writes their IDs into .env.local. Run: pnpm lyzr:setup
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import { readFileSync, writeFileSync } from "node:fs";

async function main() {
  const { agents } = await import("@/agents/defs");
  const key = process.env.LYZR_API_KEY;
  if (!key) throw new Error("Set LYZR_API_KEY in .env.local first");
  const base = process.env.LYZR_BASE_URL ?? "https://agent-prod.studio.lyzr.ai";
  let envFile = readFileSync(".env.local", "utf8");

  for (const [name, def] of Object.entries(agents)) {
    const body = {
      name: def.name,
      description: def.role,
      agent_role: def.role,
      agent_goal: "Help Indian small businesses with GST paperwork accurately, in simple words, never inventing facts.",
      agent_instructions: def.instructions,
      provider_id: process.env.LYZR_PROVIDER_ID ?? "google",
      model: process.env.LYZR_MODEL ?? "gemini/gemini-2.5-flash",
      llm_credential_id: process.env.LYZR_CREDENTIAL_ID ?? "lyzr_google",
      temperature: 0.2,
      top_p: 0.9,
      features: [],
      tools: [],
      response_format: { type: "json_object" },
      store_messages: false,
    };
    const res = await fetch(`${base}/v3/agents/`, {
      method: "POST", headers: { "content-type": "application/json", "x-api-key": key }, body: JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) { console.error(`✗ ${name}: ${res.status} ${text.slice(0, 300)}`); continue; }
    const { agent_id } = JSON.parse(text) as { agent_id: string };
    const line = `${def.env}=${agent_id}`;
    envFile = new RegExp(`^${def.env}=.*$`, "m").test(envFile) ? envFile.replace(new RegExp(`^${def.env}=.*$`, "m"), line) : `${envFile}\n${line}`;
    console.log(`✓ ${def.name}: ${agent_id}`);
  }
  writeFileSync(".env.local", envFile);
  console.log("Agent IDs saved to .env.local");
}
main().catch((e) => { console.error(e); process.exit(1); });
