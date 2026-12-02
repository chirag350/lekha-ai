// Usage: node scripts/shot.mjs <url> <outPrefix> [lang]
import { chromium } from "@playwright/test";
const [url, out, lang = "en"] = process.argv.slice(2);
const browser = await chromium.launch();
for (const [w, h, name] of [[1440, 900, "desktop"], [390, 844, "mobile"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  await ctx.addCookies([{ name: "lang", value: lang, url: new URL(url).origin }]);
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}-${name}.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
