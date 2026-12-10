// Visits app pages as the demo owner, gauntlet owner, JanAI operator, and demo accountant; saves screenshots and prints console/page errors.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3000";
const out = process.argv[3] ?? ".impeccable/review/app";
const lang = process.argv[4] ?? "en";
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
async function run(entry, paths, w, h, tag) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  await ctx.addCookies([{ name: "lang", value: lang, url: base }]);
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message.slice(0, 200)));
  await p.goto(base + entry, { waitUntil: "networkidle" });
  for (const path of paths) {
    const res = await p.goto(base + path, { waitUntil: "networkidle" });
    await p.waitForTimeout(350);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    console.log(`${tag} ${path} -> ${res.status()} ${sw > w ? `OVERFLOW ${sw}` : ""}`);
    await p.screenshot({ path: `${out}/${tag}${path.replace(/[/?=]/g, "_") || "_root"}.png`, fullPage: true });
  }
  if (errs.length) console.log("ERRORS:", [...new Set(errs)].join("\n"));
  await ctx.close();
}
const ownerPaths = ["/app", "/app/compliance", "/app/compliance/inbox", "/app/bills", "/app/bills?f=problems", "/app/credit", "/app/trucks", "/app/return/2026-11"];
await run("/demo?as=gauntlet", ownerPaths, 1440, 900, "d");
await run("/demo?as=gauntlet", ownerPaths, 390, 844, "m");
await run("/demo?as=accountant", ["/ca", "/ca/notices", "/ca/questions", "/ca/earnings", "/ca/evals"], 1440, 900, "d");
await run("/demo?as=accountant", ["/ca"], 390, 844, "m");
await run("/demo?as=janai", ["/janai"], 1440, 900, "d");
await run("/", ["/", "/try", "/live", "/story", "/login", "/mock-portal", "/r/DEMO01", "/t/demo"], 1440, 900, "d");
await b.close();
