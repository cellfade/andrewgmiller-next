import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}

const engines = { chromium, firefox, webkit };
const engine = process.argv[3] ?? "chromium";
assert(Object.hasOwn(engines, engine), "Select chromium, firefox or webkit");
const browser = await engines[engine].launch({
  executablePath: engine === "chromium" ? process.env.PORTFOLIO_CHROMIUM_PATH || undefined : undefined,
});
const routes = [
  ["/__compact-focus-missing__", 320, 320, "Back to home"],
  ["/", 320, 480, "Get in touch"],
  ["/work/ivr-orchestrator-ivr-o", 320, 480, "Inspect screenshot: The design pivot"],
];

try {
  for (const [path, width, height, name] of routes) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", colorScheme: "dark" });
    const page = await context.newPage();
    await page.goto(new URL(path, base).href);
    await page.evaluate(() => document.fonts.ready);
    const journeyTarget = page.locator("#main-content").getByRole("link", { name, exact: true });
    await journeyTarget.waitFor();
    const count = await page.locator("a[href], button, input, select, textarea, summary, [tabindex]").count();
    const atDocumentBoundary = () => page.evaluate(() => document.activeElement === document.body);

    let exited = false;
    for (let i = 0; i <= count + 1; i++) {
      await page.keyboard.press("Tab");
      if (await atDocumentBoundary()) {
        exited = true;
        break;
      }
    }
    assert(exited, `Forward Tab can leave document on ${path}`);

    let found = false;
    for (let i = 0; i <= count + 1; i++) {
      await page.keyboard.press("Shift+Tab");
      if (await journeyTarget.evaluate((link) => link === document.activeElement)) {
        found = true;
        break;
      }
    }
    assert(found, `Reverse Tab reaches "${name}" on ${path}`);
    // Read the geometry after native scrolling and any pre-paint correction.
    await page.evaluate(() => new Promise((done) => {
      requestAnimationFrame(() => requestAnimationFrame(done));
    }));
    const visibility = await journeyTarget.evaluate((link) => {
      const rect = link.getBoundingClientRect();
      const header = document.querySelector("header.sticky").getBoundingClientRect();
      const x = (rect.left + rect.right) / 2;
      const y = (rect.top + rect.bottom) / 2;
      const hit = document.elementFromPoint(x, y);
      return {
        top: rect.top,
        headerBottom: header.bottom,
        visible: hit === link || link.contains(hit),
        focusVisible: link.matches(":focus-visible"),
        width: document.documentElement.scrollWidth,
      };
    });
    assert(visibility.focusVisible && visibility.visible && visibility.top >= visibility.headerBottom && visibility.width <= width + 1,
      `${engine}: Reverse-tab target "${name}" must clear sticky navigation on ${width}×${height}: ${JSON.stringify(visibility)}`);
    await context.close();
    console.log(`PASS ${engine} ${width}×${height} ${path}: reverse Tab keeps "${name}" visible.`);
  }
} finally {
  await browser.close();
}
