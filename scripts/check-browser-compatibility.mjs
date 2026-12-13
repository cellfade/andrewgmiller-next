import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const engines = { chromium, firefox, webkit };
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const engine = process.argv[3] ?? "webkit";
assert(Object.hasOwn(engines, engine), "Select chromium, firefox or webkit");
assert(["http:", "https:"].includes(base.protocol) && base.pathname === "/" && !base.search && !base.hash && !base.username && !base.password);
const browser = await engines[engine].launch({
  executablePath: engine === "chromium" ? process.env.PORTFOLIO_CHROMIUM_PATH || undefined : undefined,
});

const path = name => new URL(name, base).href;
const menu = "Portfolio navigation";
const inspector = "Scheduling and filtering";
const sizes = [
  { width: 390, height: 844, touch: true },
  { width: 1280, height: 900, touch: false },
];

try {
  for (const { width, height, touch } of sizes) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: touch,
      // Playwright does not implement its isMobile emulation flag for Firefox.
      isMobile: touch && engine !== "firefox",
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12_000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      assert.equal((await page.goto(path("/"))).status(), 200);
      await page.getByRole("heading", { level: 1 }).waitFor();
      const appearance = page.getByRole("combobox", { name: "Appearance" });
      assert.equal(await appearance.inputValue(), "system");
      const background = await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor);
      assert.equal(background, "rgb(21, 22, 22)", "OS dark must paint the canvas dark");
      assert.equal(await page.getByRole("button", { name: /Pause.*animation/ }).count(), 0, "Static hero has no redundant pause control");
      await appearance.selectOption("light");
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
      const toggle = page.getByRole("button", { name: "Open navigation menu" });
      if (touch) await toggle.tap(); else await toggle.press("Enter");
      const nav = page.getByRole("navigation", { name: menu });
      await nav.waitFor();
      assert.deepEqual(await nav.evaluate(el => [getComputedStyle(el).transform, getComputedStyle(el).transitionDuration, el.inert]), ["none", "0s", false]);
      await page.keyboard.press("Escape");
      await nav.waitFor({ state: "hidden" });
      assert(await toggle.evaluate(el => el === document.activeElement));
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
      await appearance.filter({ has: page.locator('option[value="light"]:checked') }).waitFor({ state: "attached" });
      assert.equal(await appearance.inputValue(), "light");
      assert.equal(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), "rgb(253, 253, 252)");
      console.log(`PASS ${engine} ${width}: OS theme, override persistence, reduced menu, Escape recovery`);

      const hero = page.locator("[data-hero-motion-heading]");
      const pause = hero.getByRole("button", { name: "Pause headline animation", exact: true });
      const resume = hero.getByRole("button", { name: "Resume headline animation", exact: true });
      const off = hero.getByRole("button", { name: "Headline animation is off", exact: true });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await pause.focus();
      await page.keyboard.press("Space");
      await resume.waitFor();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await off.waitFor();
      assert.equal(await off.getAttribute("aria-disabled"), "true");
      assert(await off.evaluate(el => el === document.activeElement && el.getBoundingClientRect().height >= 44));
      assert.equal(await hero.locator("[data-playing]").count(), 0);
      await page.keyboard.press("Space");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await resume.waitFor();
      assert(await resume.evaluate(el => el === document.activeElement), "The OS setting must not erase a manual pause");
      await page.keyboard.press("Space");
      await pause.waitFor();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await off.waitFor();
      await page.keyboard.press("Tab");
      assert(await page.getByRole("link", { name: "Explore work", exact: true }).evaluate(el => el === document.activeElement));
      await off.waitFor({ state: "hidden" });
      console.log(`PASS ${engine} ${width}: live reduced-motion change retains keyboard focus and blocks playback`);

      await page.goto(path("/work/ivr-orchestrator-ivr-o"));
      const open = page.getByRole("link", { name: `Inspect screenshot: ${inspector}` });
      await page.evaluate(() => document.fonts.ready);
      await open.scrollIntoViewIfNeeded();
      if (touch) await open.tap(); else await open.press("Enter");
      const dialog = page.getByRole("dialog", { name: inspector });
      const close = dialog.getByRole("button", { name: "Close screenshot" });
      await close.waitFor();
      assert(await close.evaluate(el => el === document.activeElement));
      const size = dialog.getByRole("button", { name: "Actual size" });
      await size.click();
      const stage = dialog.getByRole("region", { name: /scroll to explore/i });
      assert(await stage.evaluate(el => el.scrollWidth > el.clientWidth));
      if (touch) await close.tap(); else await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.waitForFunction(el => document.activeElement === el, await open.elementHandle());
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(overflow <= 1, `Article must reflow without horizontal scroll, saw ${overflow}px`);
      assert.deepEqual(errors, []);
      console.log(`PASS ${engine} ${width}: inspect, actual size, focus return and reflow`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
