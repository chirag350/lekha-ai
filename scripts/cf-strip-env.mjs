/**
 * OpenNext copies every value from .env, .env.local and friends into the Worker bundle as fallbacks
 * (.open-next/cloudflare/next-env.mjs). That would ship local secrets and the localhost DATABASE_URL to
 * Cloudflare, so after each build we empty it. The Worker reads only the vars and secrets set on Cloudflare.
 */
import { writeFileSync, existsSync } from "node:fs";

const f = ".open-next/cloudflare/next-env.mjs";
if (!existsSync(f)) { console.error(`${f} not found: run opennextjs-cloudflare build first`); process.exit(1); }
writeFileSync(f, "export const production = {};\nexport const development = {};\nexport const test = {};\n");
console.log("✓ Local .env values removed from the Worker bundle");
