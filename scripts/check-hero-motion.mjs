import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}

const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const expectedAccessibleHeading = "Hi! I'm Andrew. I design software, apps and websites.";
const frame = (page) => page.locator("[data-hero-word][data-active]").evaluate((el) => ({
  word: el.getAttribute("data-hero-word"),
  visible: el.querySelectorAll("[data-shown]").length,
}));
const geometry = (page) => page.locator("[data-hero-motion-heading]").evaluate((el) => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return [x, y, width, height, document.documentElement.scrollWidth];
});
const getPlayControl = (page, label) => page.getByRole("button", { name: `${label} headline animation`, exact: true });

try {
  for (const width of [320, 390, 1440]) {
    const reduced = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: "reduce" });
    const status = await reduced.goto(base.href);
    assert.equal(status?.status(), 200);
    assert.equal(await reduced.getByRole("heading", { name: expectedAccessibleHeading, exact: true, level: 1 }).count(), 1);
    assert.equal(await getPlayControl(reduced, "Pause").count(), 0, "No inert or visible button in reduced motion");
    assert.equal(await reduced.locator("[data-hero-motion-heading] [data-playing]").count(), 0);
    assert.equal(await reduced.evaluate(() => document.getAnimations().filter((entry) => entry.playState === "running" &&
      Number(entry.effect?.getComputedTiming().endTime ?? 0) > 100).length), 0);
    for (const name of ["View EcoBee", "View Project 76", "View CareGiver360"]) {
      const link = reduced.getByRole("link", { name, exact: true });
      assert.match(await link.getAttribute("href"), /^\/projects\//);
      assert(await link.evaluate((element) => element.getBoundingClientRect().width >= 44 && element.getBoundingClientRect().height >= 44));
      await link.click({ trial: true, timeout: 5000 });
    }
    await reduced.close();
  }

  for (const width of [320, 1280, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 950 }, reducedMotion: "no-preference" });
    await page.goto(base.href, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await getPlayControl(page, "Pause").waitFor();
    assert.deepEqual(await frame(page), { word: "software.", visible: 9 });
    const initial = await geometry(page);
    if (width >= 1280) {
      const oneLine = await page.locator("[data-hero-motion-heading] h1 [aria-hidden=true]").evaluate((heading) => {
        const [intro, design] = heading.children;
        return design.getBoundingClientRect().height <= intro.getBoundingClientRect().height * 1.1;
      });
      assert.equal(oneLine, true, "The rotating phrase stays on one line on desktop");
    }
    await page.waitForFunction((empty) => {
      const shown = document.querySelector('[data-hero-word="software."][data-active]')?.querySelectorAll("[data-shown]").length;
      return empty ? shown === 0 : shown > 0 && shown < 9;
    }, width === 320);
    assert.equal(await page.getByRole("heading", { name: expectedAccessibleHeading, exact: true, level: 1 }).count(), 1);
    assert.deepEqual(await geometry(page), initial, "Deleting characters does not move or resize the heading");
    await getPlayControl(page, "Pause").focus();
    await page.keyboard.press("Space");
    await getPlayControl(page, "Resume").waitFor();
    const paused = await frame(page);
    assert.equal(paused.visible, paused.word.length, "A manual pause never freezes a fragment or blank word");
    // Stay frozen longer than a full typing or deleting step.
    await page.waitForTimeout(350);
    assert.deepEqual(await frame(page), paused);
    assert.equal(await getPlayControl(page, "Resume").evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Space");
    assert.deepEqual(await frame(page), paused, "Resume starts with the readable word still displayed");
    await page.waitForFunction(() => document.querySelector('[data-hero-word="apps."][data-active]')?.querySelectorAll("[data-shown]").length === 2);
    assert.deepEqual(await geometry(page), initial, "Switching to a shorter word does not shift layout");
    await page.waitForFunction(() => document.querySelector('[data-hero-word="websites."][data-active]')?.querySelectorAll("[data-shown]").length === 2);
    assert.deepEqual(await geometry(page), initial, "Switching to the wider word does not shift layout");
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.locator("[data-hero-motion-heading] [data-playing]").waitFor({ state: "detached" });
    assert.equal(await page.getByRole("heading", { name: expectedAccessibleHeading, exact: true, level: 1 }).count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.close();
  }
  console.log("Hero: original words, per-glyph cadence, keyboard pause/resume, offscreen suspension, reduced motion, stable geometry and project links.");
} finally {
  await browser.close();
}
