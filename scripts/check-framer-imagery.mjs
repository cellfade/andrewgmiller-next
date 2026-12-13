import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const manifest = JSON.parse(await readFile(new URL("../src/data/framer-media.json", import.meta.url)));
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const cases = [
  ["my-ui-showcase", "Clcdtdv3sAfKcBUa5Tm9WRvgo.png"],
  ["ivr-orchestrator-ivr-o", "umC3W7Cr42BLIgknmXmU2qB6lI.png"],
  ["visual-ai-workflow-perplexity-advertisment-style", "fb0EqwonYTy13dBcUehdW96Pwxk.png"],
];
try {
  for (const width of [320, 390, 810, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: "reduce", colorScheme: width === 390 ? "dark" : "light" });
    const clips = [];
    const errors = [];
    page.on("request", request => { if (/\.mp4(?:$|\?)/.test(request.url())) clips.push(request.url()); });
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(new URL("/", origin).href);
    const hero = page.getByRole("link", { name: "View Project 76" }).locator("img");
    assert.equal(await hero.evaluate(img => getComputedStyle(img).objectPosition), "50% 0%");
    const ecobee = page.getByRole("link", { name: "View EcoBee" }).locator("img");
    const delivery = await ecobee.evaluate(async img => {
      await img.decode();
      return { encodedWidth: Number(new URL(img.currentSrc).searchParams.get("w")), cssHeight: img.getBoundingClientRect().height, dpr: devicePixelRatio };
    });
    assert(delivery.encodedWidth * 2666 / 5120 >= delivery.cssHeight * delivery.dpr, "Cover crop must preserve vertical pixel density");
    const collage = await page.getByRole("link", { name: "View EcoBee" }).locator("..").locator("..").boundingBox();
    assert(collage && Math.abs(collage.width / collage.height - (width < 810 ? 312 / 309 : 327 / 324)) < .015);
    await page.goto(new URL("/work/aperture-shader-studio", origin).href);
    const aperture = page.getByRole("img", { name: "Aperture Shader Studio", exact: true });
    assert.equal(await aperture.evaluate(img => getComputedStyle(img).objectPosition), "19.4% 2.8%");
    assert.equal(Math.round((await aperture.boundingBox()).height), width >= 1200 ? 480 : width >= 810 ? 360 : 240);
    assert.match(await aperture.getAttribute("src"), /JLdwqPzZ1YD2B2Vr7C48qJNxY/);
    assert.equal(await page.getByRole("link", { name: /View full Aperture artwork/ }).getAttribute("href"), "/source-assets/JLdwqPzZ1YD2B2Vr7C48qJNxY.jpg");
    for (const [slug, source] of cases) {
      await page.goto(new URL("/work/" + slug, origin).href);
      const gallery = page.getByRole("region", { name: "Project imagery" });
      assert.equal(await gallery.locator("figure").count(), manifest.galleries[slug].length, "Article renders every source figure exactly once");
      const sample = gallery.locator(`img[data-framer-evidence][src*="${source}"]`);
      await sample.scrollIntoViewIfNeeded();
      await sample.evaluate(img => img.decode());
      const { width: iw, height: ih } = manifest.media[source];
      const box = await sample.boundingBox();
      assert(box && Math.abs(box.height - box.width * ih / iw) < 1.5);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await gallery.locator('img[src*="AofAHempoxD6GgpUru1R4RgIkN8"]').count(), 0, "Related thumbnails are not case content");
    }
    assert.deepEqual(clips, [], "Opening a case never downloads the recordings");
    await page.goto(new URL("/work/ivr-orchestrator-ivr-o", origin).href);
    const clip = await page.getByRole("link", { name: "Watch IVR Orchestrator walkthrough (opens in a new tab)", exact: true }).getAttribute("href");
    const response = await page.request.get(new URL(clip, origin).href, { headers: { range: "bytes=0-159" } });
    assert([200, 206].includes(response.status()));
    assert.match(response.headers()["content-type"], /^video\/mp4/);
    assert.match((await response.body()).subarray(0, 16).toString("latin1"), /ftyp/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS imagery and motion asset behavior at ${width}px`);
  }
} finally {
  await browser.close();
}
