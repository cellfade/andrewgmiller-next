import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const base = process.argv[2] || "http://127.0.0.1:3000";
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
try {
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 870 } });
  const review = await desktop.goto(new URL("/review?version=b", base).href);
  assert.equal(review.status(), 200);
  await desktop.getByRole("link", { name: "Search portfolio" }).click();
  await desktop.waitForURL("**/review/search?version=b");
  const field = desktop.getByRole("searchbox");
  await field.fill("Aperture");
  await desktop.getByRole("status").getByText("1 result", { exact: true }).waitFor();
  await field.press("Enter");
  const result = desktop.getByRole("link", { name: /Aperture Shader Studio/ });
  assert.equal(await result.evaluate((link) => document.activeElement === link), true);
  await result.press("Enter");
  await desktop.waitForURL("**/work/aperture-shader-studio");
  await desktop.goBack();
  const preview = await desktop.goto(new URL("/review/search?version=c", base).href);
  assert.match(preview.headers()["cache-control"], /\bno-store\b/);
  assert.match(preview.headers()["x-robots-tag"], /noindex/);
  assert.equal(await desktop.getByRole("link", { name: "Back to review" }).getAttribute("href"), "/review?version=c");
  await field.fill("unpublished studio draft");
  await desktop.getByText("No results.", { exact: false }).waitFor();
  assert.match(await desktop.getByRole("link", { name: "Browse Work" }).getAttribute("href"), /^\/work$/);
  await field.press("Escape");
  assert.equal(await field.inputValue(), "");
  assert.equal(await field.evaluate((input) => input === document.activeElement), true);

  const mobile = await browser.newPage({ ...devices["iPhone SE"], reducedMotion: "reduce", viewport: { width: 320, height: 650 } });
  await mobile.goto(new URL("/review/search", base).href);
  await mobile.getByRole("searchbox").fill("RingCentral");
  await mobile.getByRole("link", { name: /IVR Orchestrator/i }).first().waitFor();
  assert.equal(await mobile.getByRole("link", { name: /IVR Orchestrator/i }).first().getAttribute("href"), "/work/ivr-orchestrator-ivr-o");
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.equal(await mobile.getByRole("button", { name: "Clear" }).evaluate((node) => node.getBoundingClientRect().height >= 44), true);
  if (process.env.PORTFOLIO_SEARCH_SCREENSHOT) await mobile.screenshot({ path: process.env.PORTFOLIO_SEARCH_SCREENSHOT, fullPage: true });
  await mobile.getByRole("button", { name: "Clear" }).tap();
  assert.equal(await mobile.getByRole("searchbox").inputValue(), "");
  assert.equal(await mobile.getByRole("searchbox").evaluate((input) => input === document.activeElement), true);
  console.log("Preview search: entry, keyboard, relevance, clickthrough, recovery, cache policy and 320px touch passed.");
} finally {
  await browser.close();
}
