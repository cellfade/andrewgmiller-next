import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}
const url = (pathname) => new URL(pathname, base).href;
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const routes = [
  ["/", 200], ["/work/aktive-design", 200],
  ["/resources/visual-ai-workflow-perplexity-advertisment-style", 200],
  ["/contact", 200], ["/studio", 200], ["/__portfolio-uat-404__", 404],
];
const heading = (page) => page.getByRole("heading", { level: 1 }).first();
const theme = (page) => page.getByRole("combobox", { name: "Appearance", exact: true });
const visible = (locator) => locator.waitFor({ state: "visible", timeout: 10_000 });

async function open(page, path, status) {
  const response = await page.goto(url(path), { waitUntil: "domcontentloaded", timeout: 25_000 });
  if (status) assert.equal(response?.status(), status, path);
  await visible(heading(page));
  return response;
}

async function scheme(page, appearance) {
  await page.waitForFunction((wanted) => {
    const color = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
    if (!color || color.length < 3) return false;
    const average = color.slice(0, 3).map(Number).reduce((sum, channel) => sum + channel, 0) / 3;
    return wanted === "dark" ? average < 100 : average > 180;
  }, appearance);
}

async function assertAppearance(page, appearance, message) {
  const control = theme(page);
  // The prepaint script restores the color before the controlled select
  // hydrates. Wait for the option while preserving the value assertion.
  await control.filter({ has: page.locator(`option[value="${appearance}"]:checked`) }).waitFor({ state: "attached" });
  assert.equal(await control.inputValue(), appearance, message);
}

try {
  for (const [layout, width] of [["desktop", 1440], ["mobile", 390]]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: "dark", reducedMotion: "reduce", hasTouch: layout === "mobile", isMobile: layout === "mobile", deviceScaleFactor: layout === "mobile" ? 2 : 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(12_000);
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await open(page, "/", 200);
    await page.waitForLoadState("load");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => {
      const visibleImages = [...document.images].filter((image) => {
        const rect = image.getBoundingClientRect();
        return image.checkVisibility() && rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0;
      });
      return visibleImages.length > 0 && visibleImages.every((image) => image.complete && image.naturalWidth > 0);
    });
    const imageTransfer = await page.evaluate(() => performance.getEntriesByType("resource")
      .filter((entry) => entry.initiatorType === "img" || (entry.initiatorType === "link" && /\/(?:_next\/image|source-assets\/)/.test(entry.name)))
      .reduce((sum, entry) => sum + entry.transferSize, 0));
    assert(imageTransfer > 0 && imageTransfer <= 1_048_576, `${layout} cold homepage image budget (1 MiB): ${imageTransfer} bytes`);
    await scheme(page, "dark");
    assert.equal(await page.locator("html").getAttribute("data-theme"), null, "System is the default");
    await visible(theme(page));
    await theme(page).selectOption("light");
    await scheme(page, "light");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await page.reload({ waitUntil: "domcontentloaded" });
    await scheme(page, "light");
    await assertAppearance(page, "light", "Manual choice persists on reload");

    for (const [path, status] of routes) {
      await open(page, path, status);
      await scheme(page, "light");
      assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1, `${path} has one route H1`);
      await assertAppearance(page, "light", `${path} honors the saved light choice`);
    }
    await theme(page).selectOption("dark");
    await scheme(page, "dark");
    for (const [path, status] of routes) {
      await open(page, path, status);
      await scheme(page, "dark");
      await assertAppearance(page, "dark", `${path} honors the saved dark choice`);
      const longMotion = await page.evaluate(() => document.getAnimations().filter((animation) =>
        animation.playState === "running" && Number(animation.effect?.getComputedTiming().endTime ?? 0) > 150).length);
      assert.equal(longMotion, 0, `${path} runs no long animation in reduced-motion mode`);
    }

    await open(page, "/resources/animated-led-board-framer-component", 200);
    assert.match(await page.getByRole("link", { name: "Open animated demo (GIF, 2 MB)", exact: true }).getAttribute("href"), /\.gif$/);
    assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").some((entry) =>
      entry.name.includes("IxPxsWllEWHZYPEiAwBwCLPx8.gif"))), false, "The looping GIF loads only on request");
    await open(page, "/work/ivr-orchestrator-ivr-o", 200);
    await visible(page.getByRole("heading", { level: 2, name: "Case study at a glance" }));

    await theme(page).selectOption("system");
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await scheme(page, "light");
    assert.equal(await page.locator("html").getAttribute("data-theme"), null);

    await open(page, "/", 200);
    const menu = page.getByRole("button", { name: "Open navigation menu", exact: true });
    await menu.focus();
    await page.keyboard.press("Enter");
    await visible(page.getByRole("navigation", { name: "Portfolio navigation", exact: true }));
    await page.keyboard.press("Escape");
    await visible(menu);
    assert.equal(await menu.evaluate((el) => el === document.activeElement), true, "Escape restores focus");
    await open(page, "/__portfolio-uat-404__", 404);
    await page.getByRole("link", { name: "Back to home", exact: true }).click();
    await page.waitForURL(url("/"));
    assert.deepEqual(pageErrors, [], `${layout} browser errors`);
    await context.close();
    console.log(`${layout}: theme, hierarchy, motion, navigation and 404 recovery validated (simulated UAT). Initial homepage image transfer: ${imageTransfer} bytes.`);
  }
} finally {
  await browser.close();
}
