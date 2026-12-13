import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const expected = {
  "ivr-orchestrator-ivr-o": [
    ["View IVR Orchestrator in the RingCentral App Gallery", "https://www.ringcentral.com/apps/ivr-orchestrator"],
  ],
  "design-handoff-checklist-next-js-app": [
    ["Open the Design Handoff Checklist", "https://design-handoff-checklist.vercel.app/"],
    ["View the Checklist source on GitHub", "https://github.com/cellfade/design-handoff-checklist"],
  ],
  "animated-led-board-framer-component": [
    ["View Animated LED Board on Framer Marketplace", "https://www.framer.com/marketplace/components/animated-led-board/"],
  ],
  "glowing-badge-framer-component": [
    ["View Glowing Badge on Framer Marketplace", "https://www.framer.com/marketplace/components/glowing-badge/"],
  ],
};
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, reducedMotion: "reduce" });
    for (const [slug, links] of Object.entries(expected)) {
      assert.equal((await page.goto(new URL(`/work/${slug}`, base).href)).status(), 200);
      for (const [name, href] of links) {
        const link = page.getByRole("link", { name, exact: true });
        assert.equal(await link.getAttribute("href"), href);
      }
      if (slug !== "ivr-orchestrator-ivr-o") continue;

      // Exercise real keyboard activation without contacting or mutating the
      // vendor. Redirect the intercepted destination to a local fixture.
      const [name, href] = links[0];
      const local = new URL("/__work-link-test", base).href;
      await page.route(href, (route) => route.fulfill({
        status: 302,
        headers: { location: local },
      }));
      await page.route(local, (route) => route.fulfill({
        contentType: "text/html",
        body: "<h1>Work link fixture</h1>",
      }));
      await page.getByRole("link", { name, exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(local);
      await page.getByRole("heading", { name: "Work link fixture" }).waitFor();
    }
    await page.close();
  }
  console.log("Published work links: verified exact public hrefs and keyboard navigation at 390px and 1440px.");
} finally {
  await browser.close();
}
