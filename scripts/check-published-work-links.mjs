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
const resourcesFromHome = ["animated-led-board-framer-component", "glowing-badge-framer-component"];
const obsolete = {
  "animated-led-board-framer-component": /View the Animated LED Board on the Framer Marketplace:|affiliate link below|Get Started with Framer/i,
  "glowing-badge-framer-component": /View the Glowing Badge on the Framer Marketplace:|framer\.link\/cellmetax|affiliate link below|Get Started with Framer/i,
  "design-handoff-checklist-next-js-app": /Try it out:\s*design-handoff-checklist\.vercel\.app|Github:\s*github\.com\/cellfade\/design-handoff-checklist/i,
};
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });

async function verifyLinks(page, path, slug) {
  const article = page.locator("main > article");
  for (const [name, href] of expected[slug]) {
    const link = article.getByRole("link", { name, exact: true });
    assert.equal(await link.count(), 1, `${path}: one actionable ${name}`);
    assert.equal(await link.getAttribute("href"), href, path);
    assert.equal(await article.locator(`a[href="${href}"]`).count(), 1, path);
    assert((await link.boundingBox()).height >= 44, `${path}: link target is at least 44 CSS pixels high`);
  }
  if (obsolete[slug]) {
    assert.doesNotMatch(await article.innerText(), obsolete[slug], path);
    const firstDestination = article.getByRole("link", { name: expected[slug][0][0], exact: true });
    assert(await firstDestination.evaluate(link => {
      const details = link.closest("article").querySelector("#article-details, #project-details");
      return details && Boolean(link.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING);
    }), `${path}: the next action should appear before the long project details`);
    assert.doesNotMatch(await article.innerText(), /(?:^|\n)(?:Porch, RingCentral and others|CareGiver360|76 Industries)(?:\n|$)/, path);
  }
  if (slug === resourcesFromHome[0]) {
    const animation = article.getByRole("link", { name: /Open animated demo \(GIF/i });
    assert.match(await animation.getAttribute("href"), /^\/source-assets\/.*\.gif$/, path);
  }
}

async function activateKeyboard(page, [name, href]) {
  let interceptions = 0;
  const fixture = async (route) => {
    interceptions++;
    await route.fulfill({ contentType: "text/html", body: "<h1>External destination fixture</h1>" });
  };
  // One local response proves the link works without contacting a vendor.
  await page.route(href, fixture);
  try {
    await page.locator("main > article").getByRole("link", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(href);
    await page.getByRole("heading", { name: "External destination fixture" }).waitFor();
    assert.equal(interceptions, 1, "Keyboard opens exactly the expected public destination");
  } finally {
    await page.unroute(href, fixture);
  }
}

try {
  for (const width of [390, 1440]) {
    const touch = width < 768;
    const page = await browser.newPage({
      viewport: { width, height: 840 }, reducedMotion: "reduce", hasTouch: touch, isMobile: touch,
      colorScheme: touch ? "dark" : "light",
    });
    for (const slug of resourcesFromHome) {
      await page.goto(base.href);
      const path = `/resources/${slug}`;
      const card = page.locator(`main article a[href="${path}"]`);
      assert.equal(await card.count(), 1, "A resource card is reachable from Home");
      if (touch) await card.tap();
      else {
        await card.focus();
        await page.keyboard.press("Enter");
      }
      await page.waitForURL(new URL(path, base).href);
      await verifyLinks(page, path, slug);
      await activateKeyboard(page, expected[slug][0]);
    }

    for (const slug of Object.keys(expected)) {
      for (const section of ["work", "projects", "resources"]) {
        if (section === "resources" && resourcesFromHome.includes(slug)) continue;
        const path = `/${section}/${slug}`;
        assert.equal((await page.goto(new URL(path, base).href)).status(), 200, path);
        await verifyLinks(page, path, slug);
        if (section === "work" && slug === "ivr-orchestrator-ivr-o") {
          await activateKeyboard(page, expected[slug][0]);
        }
      }
    }
    await page.close();
    console.log(`PASS ${width}px: Home resource cards and twelve article URLs lead to the correct destinations.`);
  }
} finally {
  await browser.close();
}
