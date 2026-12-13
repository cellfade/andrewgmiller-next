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
const sourceRoot = "/source-assets/";
const led = "animated-led-board-framer-component";
const ledOriginal = "IxPxsWllEWHZYPEiAwBwCLPx8.gif";
const ledPoster = "animated-led-board-poster.webp";
const recordingGalleries = Object.entries(manifest.galleries)
  .map(([slug, gallery]) => [slug, gallery.filter((name) => name.endsWith(".gif")).map((name) => name.slice(0, -4))])
  .filter(([, stems]) => stems.length);

async function verifyRecordingInventory() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const loadedMotion = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith(".mp4") || request.url().includes(".gif")) loadedMotion.push(path);
  });
  try {
    for (const [slug, stems] of recordingGalleries) {
      const response = await page.goto(new URL(`/work/${slug}`, origin).href);
      assert.equal(response.status(), 200, slug);
      const gallery = page.getByRole("region", { name: "Project imagery" });
      const expectedClips = stems.map((stem) => `${sourceRoot}recordings/${stem}.mp4`);
      const links = await gallery.locator('a[href$=".mp4"]').evaluateAll((nodes) => nodes.map((el) => el.getAttribute("href")));
      assert.deepEqual(links, expectedClips, `${slug}: one recording link per derivative in source order`);
      for (const stem of stems) {
        const poster = `${sourceRoot}recordings/${stem}.webp`;
        const posters = gallery.locator("img");
        const sources = await posters.evaluateAll((nodes) => nodes.map((img) => {
          const url = new URL(img.getAttribute("src"), location.href);
          return url.searchParams.get("url") ?? url.pathname;
        }));
        assert.equal(sources.filter((url) => url === poster).length, 1, `${slug}: one still for ${stem}`);
      }
    }

    for (const prefix of ["work", "projects", "resources"]) {
      const response = await page.goto(new URL(`/${prefix}/${led}`, origin).href);
      assert.equal(response.status(), 200);
      const banner = page.getByRole("img", { name: "Animated LED Board Framer Component", exact: true });
      assert.match(await banner.getAttribute("src"), new RegExp(ledPoster));
      const demo = page.getByRole("link", { name: "Open animated demo (GIF, 2 MB)", exact: true });
      assert.equal(await demo.count(), 1);
      assert.equal(await demo.getAttribute("href"), `${sourceRoot}${ledOriginal}`);
      const gallery = page.getByRole("region", { name: "Project imagery" });
      assert.equal(await gallery.locator("figure").count(), 2);
      for (const source of ["jgCFKtPzAFUfXs8XKen3qlQojHo.webp", "BITPAIfgQ5TTXWwoJaFJtSLce8w.png"]) {
        const still = gallery.locator(`img[src*="${source}"]`);
        await still.scrollIntoViewIfNeeded();
        await still.evaluate((img) => img.decode());
      }
      assert.equal(await gallery.locator(`[href*="${ledOriginal}"], [src*="${ledOriginal}"]`).count(), 0);
    }
    assert.deepEqual(loadedMotion, [], "No GIF or MP4 loads while browsing or scrolling case evidence");

    const stems = new Set(recordingGalleries.flatMap(([, names]) => names));
    for (const stem of stems) {
      for (const [ext, contentType, signature, from, to] of [
        ["webp", /^image\/webp/, /^WEBP$/, 8, 12],
        ["mp4", /^video\/mp4/, /^ftyp$/, 4, 8],
      ]) {
        const path = `${sourceRoot}recordings/${stem}.${ext}`;
        const response = await page.request.get(new URL(path, origin).href, { headers: { range: "bytes=0-31" } });
        assert([200, 206].includes(response.status()), path);
        assert.match(response.headers()["content-type"], contentType);
        assert.match((await response.body()).toString("ascii", from, to), signature);
        await response.dispose();
      }
      const archived = await page.request.head(new URL(`${sourceRoot}${stem}.gif`, origin).href);
      assert.equal(archived.status(), 404, `Archived original must not be served: ${stem}`);
      await archived.dispose();
    }

    const demo = page.getByRole("link", { name: "Open animated demo (GIF, 2 MB)", exact: true });
    await Promise.all([
      page.waitForURL(`**/${ledOriginal}`),
      demo.click(),
    ]);
    assert.equal(new URL(page.url()).pathname, `${sourceRoot}${ledOriginal}`);
    assert.deepEqual(loadedMotion, [`${sourceRoot}${ledOriginal}`], "Only the requested LED demo loads");
    console.log(`PASS all ${stems.size} recording pairs, archived originals excluded and all LED detail routes opt in`);
  } finally {
    await page.close();
  }
}

try {
  await verifyRecordingInventory();
  for (const width of [320, 390, 810, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: "reduce", colorScheme: width === 390 ? "dark" : "light" });
    const clips = [];
    const errors = [];
    page.on("request", request => { if (/\.mp4(?:$|\?)/.test(request.url())) clips.push(request.url()); });
    page.on("pageerror", error => errors.push(error.message));
    if (width === 320 || width === 1440) {
      for (const prefix of ["work", "projects", "resources"]) {
        const response = await page.goto(new URL(`/${prefix}/conductor-reducing-enterprise-onboarding-time-by-40`, origin).href);
        assert.equal(response.status(), 200);
        const article = page.getByRole("article").first();
        assert.equal(await article.getByRole("heading", { level: 1 }).innerText(), "Conductor - Reducing enterprise onboarding time by 40%");
        assert.equal(await article.getByText(/I led UX and UI for Conductor, RingCentral’s internal tool/).count(), 1);
        assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /I led UX and UI for Conductor/);
        const cover = article.getByRole("img", { name: /Conductor workspace and data collection screen collage/ });
        const geometry = await cover.evaluate(async (img) => {
          await img.decode();
          const rect = img.getBoundingClientRect();
          return { ratio: rect.width / rect.height, fit: getComputedStyle(img).objectFit, src: img.currentSrc };
        });
        assert(Math.abs(geometry.ratio - 16 / 9) < .005, JSON.stringify(geometry));
        assert.equal(geometry.fit, "contain");
        assert.match(geometry.src, /ntQ8GF5y3pw5vOOUMTFl8b7Rvls/);
      }
    }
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
