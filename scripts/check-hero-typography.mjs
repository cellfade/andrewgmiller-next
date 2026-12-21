import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { chromium, firefox, webkit } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}
const engine = process.argv[3] ?? "chromium";
const browserType = { chromium, firefox, webkit }[engine];
if (!browserType) throw new Error("Select chromium, firefox or webkit.");
const browser = await browserType.launch({
  executablePath: engine === "chromium" ? process.env.PORTFOLIO_CHROMIUM_PATH || undefined : undefined,
});
const widths = [320, 390, 809, 810, 1024, 1170, 1171, 1440];
const titleName = "Hi! I'm Andrew. I design software, apps and websites.";

async function bounded(action, label, ms = 10000) {
  const controller = new AbortController();
  try {
    return await Promise.race([
      action(),
      delay(ms, undefined, { signal: controller.signal }).then(() => {
        throw new Error(`${label}: timed out after ${ms}ms`);
      }),
    ]);
  } finally {
    controller.abort();
  }
}

async function waitForHeroFont(page, label) {
  // Firefox's Playwright protocol can hang resolving in-page promises with
  // page scripts disabled. Keep each evaluation synchronous; poll from Node.
  await bounded(async () => {
    for (let i = 0; i < 25; i++) {
      const loaded = await page.evaluate(() => {
        const h1 = document.querySelector("[data-hero-motion-heading] h1");
        if (!h1) return false;
        const normalize = (value) => value.trim().replace(/^['"]|['"]$/g, "");
        const primary = normalize(getComputedStyle(h1).fontFamily.split(",")[0]);
        return document.fonts.status === "loaded" &&
          [...document.fonts].some((face) => normalize(face.family) === primary && face.status === "loaded");
      });
      if (loaded) return;
      await delay(100);
    }
    throw new Error(`${label}: primary hero font did not load`);
  }, `${label} font readiness`);
}

const modes = [
  { reducedMotion: "no-preference", javaScriptEnabled: true, samples: widths, description: "animated" },
  { reducedMotion: "reduce", javaScriptEnabled: true, samples: [320, 809, 810], description: "reduced motion with scripts" },
  { reducedMotion: "reduce", javaScriptEnabled: false, samples: widths, description: "reduced motion without scripts" },
];

try {
  for (const { reducedMotion, javaScriptEnabled, samples, description } of modes) {
    for (const width of samples) {
      // Each viewport is a cold load, not a revalidation of the previous sample.
      const context = await browser.newContext({ reducedMotion, javaScriptEnabled, viewport: { width, height: 900 } });
      const page = await context.newPage();
      const label = `${engine} ${width}px (${description})`;
      assert.equal((await page.goto(base.href))?.status(), 200, `${label} fresh document`);
      if (javaScriptEnabled) {
        await page.locator("[data-hero-motion-heading] [data-ready]").waitFor({ state: "attached" });
      }
      await waitForHeroFont(page, label);
      const heading = page.getByRole("heading", { level: 1, name: titleName, exact: true });
      assert.equal(await bounded(() => heading.count(), `${label} heading`), 1, "One accessible title in both motion modes");
      const data = await bounded(() => heading.evaluate((h1) => {
        const visible = h1.querySelector("[aria-hidden=true]");
        const [intro, secondary] = visible.children;
        const [prefix, slot] = secondary.children;
        const words = [...slot.querySelectorAll("[data-hero-word]")];
        const fallback = slot.lastElementChild;
        const type = (element) => {
          const style = getComputedStyle(element);
          return [style.fontSize, style.lineHeight, style.fontFamily, style.fontWeight, style.letterSpacing];
        };
        const rect = (element) => {
          const { top, bottom, left, right } = element.getBoundingClientRect();
          return { top, bottom, left, right };
        };
        return {
          title: type(h1), segments: [intro, prefix, fallback, ...words, ...words.flatMap((word) => [...word.children])].map(type),
          words: words.map((word) => word.textContent),
          wordRects: [...words, fallback].map(rect), intro: rect(intro), prefix: rect(prefix), titleRect: rect(h1),
          fallbackOpacity: getComputedStyle(fallback).opacity,
          hydrated: Boolean(h1.parentElement.querySelector("[data-ready]")),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        };
      }), `${label} geometry`);
      assert.equal(data.hydrated, javaScriptEnabled, `${label} hydration state`);
      assert.deepEqual(data.title.slice(0, 2), width < 810 ? ["40px", "48px"] : ["48px", "56px"], label);
      assert.deepEqual(data.words, ["software.", "apps.", "websites."], label);
      for (const type of data.segments) assert.deepEqual(type, data.title, `${label} shared glyph typography`);
      assert.equal(data.overflow, false, `${label} page reflow`);
      assert.equal(data.fallbackOpacity, reducedMotion === "reduce" ? "1" : "0", `${label} static fallback`);
      for (const word of data.wordRects) {
        assert(word.right <= data.titleRect.right + 1 && word.left >= data.titleRect.left - 1, `${label} whole word inside heading`);
        if (width >= 390) {
          assert(word.top < data.prefix.bottom && word.bottom > data.prefix.top, `${label} word and prefix share a line`);
          assert(data.intro.bottom <= word.top + 1, `${label} intro sits above the word`);
        }
      }
      await bounded(() => context.close(), `${label} context close`);
    }
    console.log(`PASS ${engine}: ${samples.join(", ")}px, ${description}; shared text scale and word fit.`);
  }
} finally {
  await bounded(() => browser.close(), `${engine} browser close`);
}
