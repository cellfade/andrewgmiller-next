import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const manifest = JSON.parse(readFileSync(new URL("../src/data/framer-media.json", import.meta.url), "utf8"));
const showcase = JSON.parse(readFileSync(new URL("../src/data/showcase-imagery.json", import.meta.url), "utf8"));
const original = manifest.galleries[showcase.slug];
const expected = original.map((src) => src.endsWith(".gif") ? `recordings/${src.slice(0, -4)}.webp` : src);
const sizes = [6, 6, 4, 4, 7];
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });

try {
  for (const [route, width] of [["work", 320], ["work", 390], ["work", 1440], ["projects", 390], ["resources", 390]]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: "reduce" });
    const motion = [];
    const errors = [];
    page.on("request", (request) => { if (/\.(gif|mp4)(?:$|\?|%)/i.test(request.url())) motion.push(request.url()); });
    page.on("pageerror", (error) => errors.push(error.message));
    assert.equal((await page.goto(new URL(`/${route}/${showcase.slug}`, base).href)).status(), 200);
    const gallery = page.getByRole("region", { name: "Project imagery", exact: true });
    assert.equal(await gallery.locator("figure").count(), 28);
    assert.equal(await gallery.getByRole("heading", { level: 2, name: "Project imagery" }).count(), 1);
    const sections = showcase.groups.filter(({ heading }) => heading);
    assert.deepEqual(await gallery.getByRole("heading", { level: 3 }).allTextContents(), sections.map(({ heading }) => heading));
    for (const [index, { heading }] of sections.entries()) {
      assert.equal(await gallery.getByRole("region", { name: heading, exact: true }).locator("figure").count(), sizes[index]);
    }
    assert.equal(await page.getByText("Consumer Moving Funnel Figma Inspect", { exact: true }).count(), 0);
    assert.equal(await gallery.getByRole("link", { name: "Read the IVR Orchestrator case study" }).getAttribute("href"), "/work/ivr-orchestrator-ivr-o");
    const jump = gallery.getByRole("navigation", { name: "Jump to showcase section" }).getByRole("link", { name: "IVR Orchestrator (RingCentral)", exact: true });
    await jump.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(url => url.hash === "#showcase-ringcentral");
    assert(await gallery.getByRole("heading", { name: "IVR Orchestrator (RingCentral)", exact: true })
      .evaluate(el => el === document.activeElement && el.getBoundingClientRect().top >= 64));
    const actual = await gallery.locator("img").evaluateAll((nodes) => nodes.map((image) => {
      const url = new URL(image.getAttribute("src"), location.href);
      return (url.searchParams.get("url") ?? url.pathname).replace("/source-assets/", "");
    }));
    assert.deepEqual(actual, expected);
    for (const [source, { alt, recording }] of Object.entries(showcase.media)) {
      const image = gallery.getByRole("img", { name: alt, exact: true });
      assert.equal(await image.count(), 1);
      if (recording) {
        const link = gallery.getByRole("link", { name: `Watch ${recording} (opens in a new tab)`, exact: true });
        assert.equal(await link.innerText(), `Watch ${recording}`);
        assert.equal(await link.getAttribute("href"), `/source-assets/recordings/${source.slice(0, -4)}.mp4`);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((el) => el.decode());
      }
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(motion, []);
    assert.deepEqual(errors, []);
    console.log(`PASS showcase imagery reading structure and on-demand media: ${route} at ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
