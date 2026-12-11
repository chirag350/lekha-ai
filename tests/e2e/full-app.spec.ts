import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  page.on("response", (r) => { if (r.status() >= 500) errors.push(`http ${r.status()}: ${r.url()}`); });
  return errors;
}

async function assertCleanPage(page: Page, path: string, viewportWidth: number) {
  const res = await page.goto(path, { waitUntil: "networkidle" });
  expect(res?.status(), `status for ${path}`).toBeLessThan(400);
  await page.waitForTimeout(200);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `horizontal overflow on ${path} at ${viewportWidth}px`).toBeLessThanOrEqual(viewportWidth);
}

test.describe("Public & Marketing UI (en / hi / kn, desktop & mobile)", () => {
  for (const lang of ["en", "hi", "kn"] as const) {
    for (const [tag, w, h] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
      test(`landing page (${lang}, ${tag}) renders bill demo, compliance, pricing with zero errors/overflow`, async ({ browser }) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
        await ctx.addCookies([{ name: "lang", value: lang, url: process.env.E2E_BASE_URL ?? "http://localhost:3000" }]);
        const page = await ctx.newPage();
        const errors = trackErrors(page);
        await assertCleanPage(page, "/", w);
        await expect(page.locator("#try ol > li")).toHaveCount(3);
        await expect(page.locator("#pricing")).toBeVisible();
        await expect(page.locator("#compliance")).toBeVisible();
        expect(errors, `errors on / (${lang}, ${tag})`).toEqual([]);
        await ctx.close();
      });
    }
  }

  test("public routes (/try, /live, /story, /login, /mock-portal, /judges, /evals, /t/demo) load cleanly", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = trackErrors(page);
    for (const path of ["/try", "/live", "/story", "/story?read=1", "/login", "/mock-portal", "/judges", "/evals", "/t/demo"]) {
      await assertCleanPage(page, path, 1440);
    }

    // Every pre-recorded static Story Mode MP3 in voice-manifest.json returns HTTP 200
    const manifest = JSON.parse(readFileSync("src/story/voice-manifest.json", "utf8")) as {
      lines: Record<string, { src: string }>;
    };
    for (const entry of Object.values(manifest.lines)) {
      const r = await page.request.get(entry.src);
      expect(r.status(), `static audio ${entry.src}`).toBe(200);
    }
    expect(errors).toEqual([]);
  });
});

test.describe("Owner App, Manual Controls, Canteen Demo & JanAI Café", () => {
  test("owner workflow: Home, Compliance custom reminder & pause, Inbox, Bills manual edit, Credit IMS, Trucks, Return", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = trackErrors(page);

    await page.goto("/demo?as=owner", { waitUntil: "load" });
    await expect(page).toHaveURL(/\/app/);

    for (const path of ["/app", "/app/bills", "/app/credit", "/app/trucks", "/app/return/2026-11", "/app/compliance", "/app/compliance/inbox"]) {
      await assertCleanPage(page, path, 1440);
    }

    // VPW ITC Clarity + 2026 IMS Inbox interactive check (operate on filed pending bill PTI/931, then restore)
    await page.goto("/app/credit", { waitUntil: "networkidle" });
    await expect(page.getByText(/Check the faded bill number/i)).toBeVisible();
    const ptiRow = page.locator("li", { hasText: "PTI/931" }).first();
    await expect(ptiRow).toBeVisible();
    await ptiRow.getByRole("button", { name: /^Pending$/i }).click();
    await expect(page.getByText(/Marked Pending/i)).toBeVisible({ timeout: 10_000 });
    await ptiRow.getByRole("button", { name: /^Accept$/i }).click();
    await expect(page.getByText(/Accepted in 2026 IMS/i)).toBeVisible({ timeout: 10_000 });

    // Compliance Pack ZIP download check from /app/return/2026-11
    await page.goto("/app/return/2026-11", { waitUntil: "networkidle" });
    const packHref = await page.locator('a[href$="/scrutiny-pack.zip"], a[href$="/compliance-pack.zip"]').first().getAttribute("href");
    expect(packHref).toBeTruthy();
    const zipRes = await page.request.get(packHref!);
    expect(zipRes.status(), "compliance-pack.zip HTTP status").toBe(200);
    expect((await zipRes.body()).length).toBeGreaterThan(200);

    // Manual Control: Custom Compliance Task + Reminder Toggle
    await page.goto("/app/compliance", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Add custom reminder/i }).click();
    await page.locator('input[name="title"]').fill("E2E Shop Trade Licence Check");
    await page.locator('input[name="dueDate"]').fill("2026-12-25");
    await page.getByRole("button", { name: /^Save$/i }).click();
    const customItem = page.getByText("E2E Shop Trade Licence Check").first();
    await expect(customItem).toBeVisible({ timeout: 10_000 });
    await customItem.click();
    await page.getByRole("button", { name: /^Remove$/i }).first().click();

    // Pause & Resume Reminders (resilient to starting state, restores original state)
    const onBtn = page.getByRole("button", { name: /Reminders: On/i });
    const offBtn = page.getByRole("button", { name: /Reminders: Paused/i });
    if (await onBtn.isVisible().catch(() => false)) {
      await onBtn.click();
      await expect(offBtn).toBeVisible({ timeout: 15_000 });
      await offBtn.click();
      await expect(onBtn).toBeVisible({ timeout: 15_000 });
    } else {
      await offBtn.click();
      await expect(onBtn).toBeVisible({ timeout: 15_000 });
      await onBtn.click();
      await expect(offBtn).toBeVisible({ timeout: 15_000 });
    }

    // Manual Control: Bill inline manual edit panel opens
    await page.goto("/app/bills", { waitUntil: "load" });
    const firstBill = page.locator('a[href^="/app/bills/"]').first();
    await firstBill.click();
    await page.waitForLoadState("load");
    const editBtn = page.getByRole("button", { name: /^Edit bill$/i });
    if (await editBtn.isVisible()) {
      await editBtn.click();
      await expect(page.locator('input[name="invoiceNo"]')).toBeVisible();
    }

    // Mobile check on /app/compliance and /app
    await page.setViewportSize({ width: 390, height: 844 });
    await assertCleanPage(page, "/app", 390);
    await assertCleanPage(page, "/app/compliance", 390);
    expect(errors).toEqual([]);
  });

  test("canteen demo & JanAI Café routes load with zero errors", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const errors = trackErrors(page);

    await page.goto("/demo?as=canteen", { waitUntil: "load" });
    for (const path of ["/app", "/app/compliance", "/app/compliance/inbox"]) {
      await assertCleanPage(page, path, 1440);
    }

    await page.goto("/demo?as=janai", { waitUntil: "load" });
    await expect(page).toHaveURL(/\/janai/);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(1440);

    expect(errors).toEqual([]);
  });
});
