import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
assert(["http:", "https:"].includes(base.protocol) && base.pathname === "/" && !base.search && !base.hash && !base.username && !base.password);
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const expectedMarks = {
  "Vercel v0": ["https://v0.app/ref/I6KY1O", "2fSH7Y6aXwmYTCy28Z6Znbz90.jpg"],
  Framer: ["https://framer.link/cellmetax", "wFZF9x8nSj7YG2xaeKC3ydRaSuM.jpg"],
  "Adobe Creative Suite": ["https://www.adobe.com/", "mgVauIVylA8vE4iiteEsyHHWcTw.jpeg"],
  ChatGPT: ["https://chatgpt.com/", "8mXbOuK4TBvcr0yHTMS2fQCPU4.png"],
  Paper: ["https://paper.design/", "HGgzagmXuNih9AAvuCH8iNDio.png"],
};
const groupTitles = ["Design and imagery", "Prototyping and development", "Motion", "Research and collaboration"];
const findTool = (scope, name) => scope.getByRole("link", { name: new RegExp(`^${name} `) });
const scope = (page, heading) => page.getByRole("heading", { name: heading, exact: true }).locator("..");
const open = async (page, path) => assert.equal((await page.goto(new URL(path, base).href)).status(), 200);

async function checkMarks(parent) {
  for (const [name, [href, img]] of Object.entries(expectedMarks)) {
    const link = findTool(parent, name);
    assert.equal(await link.getAttribute("href"), href, name);
    const icon = link.locator("img");
    assert.equal(await icon.getAttribute("alt"), "", "adjacent text names the decorative logo");
    const path = new URL(await icon.getAttribute("src"), base).searchParams.get("url");
    assert.equal(path, `/source-assets/${img}`, name);
    await icon.scrollIntoViewIfNeeded();
    assert(await icon.evaluate(el => el.decode().then(() => el.naturalWidth > 0)), name);
  }
}

try {
  for (const [width, height, colorScheme] of [[320, 640, "light"], [390, 844, "dark"], [790, 390, "dark"], [1440, 900, "light"]]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: "reduce" });
    page.setDefaultTimeout(15_000);
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    await open(page, "/");
    const homeStack = scope(page, "Tech Stack");
    assert.equal(await homeStack.locator("li").count(), 9);
    await checkMarks(homeStack);
    const projects = scope(page, "Projects and Design Work");
    const porch = projects.getByRole("link", { name: /4X Conversion.*Porch/ });
    assert(await porch.isVisible(), "the substantive project is available at this width");
    assert.equal(await porch.getAttribute("href"), "/projects/4x-conversion-saas-unified-consumer-funnel");
    const resources = scope(page, "Resources and Extras");
    assert.equal(await resources.getByText("Label", { exact: true }).count(), 0);
    const led = resources.getByRole("link", { name: /Animated LED Board Framer Component/ });
    assert(await led.isVisible());
    assert.equal(await led.getByText("Framer component", { exact: true }).count(), 0);
    const measure = await led.locator("p").evaluate(node => ({ width: node.getBoundingClientRect().width, card: node.closest("a").getBoundingClientRect().width }));
    assert(measure.width >= Math.min(300, measure.card * .9), "resource descriptions must not be pinched beside a redundant badge");
    if (width >= 768) {
      const workflow = resources.getByRole("link", { name: /Recreating a Perplexity ad/ });
      assert.equal(await workflow.getAttribute("href"), "/resources/visual-ai-workflow-perplexity-advertisment-style");
    }
    await homeStack.getByRole("link", { name: "See All Tools", exact: true }).click();
    await page.waitForURL(new URL("/stack", base).href);
    const stack = page.getByRole("main");
    assert.deepEqual(await stack.getByRole("heading", { level: 2 }).allTextContents(), groupTitles);
    assert.equal(await stack.locator("li").count(), 21);
    await checkMarks(stack);
    assert.equal(await findTool(stack, "Lottie").getAttribute("href"), "https://lottie.airbnb.tech/");
    assert.equal(await findTool(stack, "Slack").innerText(), "Slack\nTeam communication");
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const links = stack.locator("ul a");
    assert(await links.evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().height >= 44)));
    const figma = findTool(stack, "Figma");
    await figma.press("Tab");
    await page.keyboard.press("Shift+Tab");
    assert(await figma.evaluate(node => node.matches(":focus-visible") && getComputedStyle(node).outlineStyle !== "none"));
    await page.keyboard.press("Tab");
    assert(await findTool(stack, "Paper").evaluate(node => node === document.activeElement), "keyboard order follows visual order");
    await links.last().focus();
    for (let index = await links.count() - 1; index >= 0; index--) {
      assert(await links.nth(index).evaluate(node => {
        const edge = document.querySelector("header").getBoundingClientRect().bottom;
        const { top, bottom } = node.getBoundingClientRect();
        return node === document.activeElement && top >= edge + 5 && bottom <= innerHeight;
      }), `Keyboard focus must clear the sticky header: ${await links.nth(index).innerText()} (${width}×${height})`);
      if (index > 0) await page.keyboard.press("Shift+Tab");
    }
    assert.deepEqual(pageErrors, []);
    console.log(`PASS homepage to Stack at ${width}px ${colorScheme}: portfolio order, categories, logo/links, target sizes and keyboard`);
    await page.close();
  }
} finally {
  await browser.close();
}
