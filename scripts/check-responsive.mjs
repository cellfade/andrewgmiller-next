import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}

const paths = [
  ["/", 200],
  ["/work", 200],
  ["/work/aktive-design", 200],
  ["/resources", 200],
  ["/resources/visual-ai-workflow-perplexity-advertisment-style", 200],
  ["/contact", 200],
  ["/studio", 200],
  ["/__portfolio-responsive-missing__", 404],
];
const executablePath = process.env.PORTFOLIO_CHROMIUM_PATH || undefined;
const browser = await chromium.launch({ executablePath });
const failures = [];

try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  for (const path of paths) {
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      try {
        const response = await page.goto(new URL(path[0], base).href, { waitUntil: "load", timeout: 20_000 });
        assert.equal(response?.status(), path[1], "HTTP status");
        await page.evaluate(() => document.fonts.ready);
        const viewport = await page.evaluate(() => ({ visible: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
        assert(viewport.content <= viewport.visible + 1, `content is ${viewport.content}px wide in a ${viewport.visible}px viewport`);
      } catch (error) {
        failures.push(`${path[0]} at ${width}px: ${error.message}`);
      }
    }
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Checked reflow on ${paths.length} routes at four viewport widths, 320–1440 CSS px.`);
}
