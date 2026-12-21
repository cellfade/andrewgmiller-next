import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const cases = [
  {
    slug: "creating-an-ai-chabot-ehr-platform",
    decision: /phasing in AI/i,
    heading: "The care record came first",
    screens: 6,
  },
  {
    slug: "ivr-orchestrator-ivr-o",
    decision: /combining audio clips into a single file/i,
    heading: "An idea from video editing",
    screens: 11,
  },
];

const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
try {
  for (const [width, height, colorScheme] of [[320, 740, "dark"], [1440, 900, "light"]]) {
    const touch = width < 768;
    const page = await browser.newPage({
      viewport: { width, height }, colorScheme, hasTouch: touch, isMobile: touch, reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const { slug, decision, heading, screens } of cases) {
      for (const section of ["projects", "work", "resources"]) {
        const path = `/${section}/${slug}`;
        const url = new URL(path, origin).href;
        if (slug === cases[0].slug && section === "projects") {
          await page.goto(origin.href);
          await page.locator(`main article a[href="${path}"]`).click();
          await page.waitForURL(url);
        } else {
          assert.equal((await page.goto(url)).status(), 200, path);
        }
        const article = page.locator("main > article");
        const recap = article.getByRole("region", { name: "Case study at a glance" });
        await recap.waitFor();
        assert.deepEqual(await recap.locator("dt").allTextContents(), ["The problem", "My role", "The design decision"]);
        assert.match(await recap.locator("dd").last().innerText(), decision);
        assert.equal(await article.getByRole("heading", { level: 2, name: heading }).count(), 1);
        assert.doesNotMatch(await article.innerText(),
          /Figma (Prototype|Inspect) Link|See an Early Prototype|Play around in the prototype|Google Slides presentation|76 Industries|Porch, RingCentral and others|Andrew Miller is a full-stack/i);
        const gallery = article.getByRole("region", { name: "Project imagery", exact: true });
        assert.equal(await gallery.locator("figure").count(), screens);
        assert.equal(await gallery.locator('a[href$=".mp4"]').count(), 1);
        if (slug === cases[0].slug) {
          assert.equal(await gallery.getByRole("img").count(), 6);
          const recording = gallery.getByRole("link", { name: "Watch the CareGiver360 prototype walkthrough (opens in a new tab)", exact: true });
          assert.equal(await recording.getAttribute("href"), "/source-assets/recordings/UHNJGUOeuJ6CB7i2HNljPHIuT6g.mp4");
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        const contact = article.getByRole("link", { name: "Contact Andrew", exact: true });
        assert.equal(await contact.getAttribute("href"), "/contact");

        if (section === "resources") continue;
        await page.evaluate(() => document.fonts.ready);
        const jump = recap.getByRole("link", { name: "Jump to project screens" });
        await jump.focus();
        await page.keyboard.press("Enter");
        await page.waitForURL(url + "#case-evidence");
        const destination = article.getByRole("heading", { name: "Project screens", exact: true });
        assert(await destination.evaluate((node) =>
          node === document.activeElement && node.getBoundingClientRect().top >= document.querySelector("header").getBoundingClientRect().bottom));
        assert((await contact.boundingBox()).height >= 44);
        if (touch) await contact.tap();
        else {
          await contact.focus();
          await page.keyboard.press("Enter");
        }
        await page.waitForURL(new URL("/contact", origin).href);
        await page.getByRole("heading", { name: "Email me directly" }).waitFor();
        assert.equal(await page.locator('main a[href^="mailto:"]').count() > 0, true);
      }
    }
    const summaries = [
      {
        slug: "zero-to-one-with-a-2-5mm-fitness-tech-start-up",
        title: "Zero to One with a $2.5MM Fitness Tech Start-up",
        evidence: [/BaziFIT/i, /workout/i, /research/i, /test/i, /dark interface/i, /gym/i],
      },
      {
        slug: "2x-conversion-intent-redesigned-hah-homepage",
        title: "2x Conversion Intent: Redesigned HAH Homepage",
        evidence: [/HireAHelper/i, /home ?page/i, /moving/i, /book/i, /movers with a truck/i, /movers only/i],
      },
    ];
    for (const { slug, title, evidence } of summaries) {
      for (const section of ["work", "projects", "resources"]) {
        const path = `/${section}/${slug}`;
        assert.equal((await page.goto(new URL(path, origin).href)).status(), 200, path);
        const article = page.locator("main > article");
        assert.equal(await article.getByRole("heading", { level: 1 }).innerText(), title, path);
        const intro = (await article.locator("h1 + p").innerText()).trim();
        for (const fact of evidence) {
          assert.match(intro, fact, `${path}: the intro should explain the actual project`);
        }
        assert.doesNotMatch(intro, /Andrew Miller is a full-stack|\d|funding|valuation|revenue|completed bookings|conversion/i, path);
        assert.equal(await page.locator('meta[name="description"]').getAttribute("content"), intro, path);
        assert.equal(await page.locator('meta[property="og:description"]').getAttribute("content"), intro, path);
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `https://andrewgmiller.com${path}`);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
      }
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS case narratives, alias metadata, keyboard jump and contact handoff at ${width}px`);
  }
} finally {
  await browser.close();
}
