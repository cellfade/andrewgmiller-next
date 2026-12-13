import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const canonicalPath = "/work/ivr-orchestrator-ivr-o";
const original = "/source-assets/WcrR2NRj8USF52fwQCOOwd2cJpQ.png";
const title = "Scheduling and filtering";
const label = `Inspect screenshot: ${title}`;
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });

try {
  for (const { width, height, touch, colorScheme, reducedMotion } of [
    { width: 320, height: 740, touch: true, colorScheme: "light", reducedMotion: "reduce" },
    { width: 390, height: 844, touch: true, colorScheme: "dark", reducedMotion: "no-preference" },
    { width: 844, height: 390, touch: true, colorScheme: "light", reducedMotion: "reduce" },
    { width: 1280, height: 900, touch: false, colorScheme: "light", reducedMotion: "no-preference" },
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, colorScheme, reducedMotion });
    const requests = [];
    const exceptions = [];
    page.on("request", (request) => requests.push(new URL(request.url()).pathname));
    page.on("pageerror", (error) => exceptions.push(error.message));
    assert.equal((await page.goto(new URL(canonicalPath, base).href)).status(), 200);
    assert.match(await page.getByRole("heading", { level: 1 }).innerText(), /IVR Orchestrator/);
    assert.equal(await page.getByRole("link", { name: /^Inspect screenshot/ }).count(), 3);
    const opener = page.getByRole("link", { name: label, exact: true });
    await opener.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    assert(!requests.includes(original), "Do not download full-size original before interaction");
    const trigger = async () => {
      if (touch) await opener.tap();
      else {
        await opener.evaluate((link) => link.focus({ preventScroll: true }));
        await page.keyboard.press("Enter");
      }
    };
    await opener.evaluate((link) => {
      link.scrollIntoView({ block: "center", behavior: "instant" });
      // Touch automation or a late layout adjustment can scroll before the
      // actual click. Measure the viewport where the visitor activated it.
      link.addEventListener("click", () => { link.dataset.activationScroll = String(window.scrollY); }, { capture: true, once: true });
    });
    await trigger();
    const activation = await opener.getAttribute("data-activation-scroll");
    assert.notEqual(activation, null);
    const scrollBefore = Number(activation);
    const dialog = page.getByRole("dialog", { name: title, exact: true });
    const image = dialog.getByRole("img");
    await image.evaluate((element) => element.decode());
    const close = dialog.getByRole("button", { name: "Close screenshot" });
    assert(await close.evaluate((element) => element === document.activeElement));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await dialog.evaluate((element) => element.getAnimations({ subtree: true }).length), 0);
    const size = dialog.getByRole("button", { name: "Actual size" });
    await size.click();
    const region = dialog.getByRole("region", { name: /Scroll to explore/ });
    await page.waitForFunction(() => {
      const area = document.querySelector("[data-actual-size]");
      return area?.querySelector("img")?.getBoundingClientRect().width === 1920 && area.scrollWidth >= 1920;
    });
    const [scrollWidth, clientWidth] = await region.evaluate((element) => [element.scrollWidth, element.clientWidth]);
    assert.equal(scrollWidth, 1920);
    assert(scrollWidth > clientWidth);
    const edges = await region.evaluate((element) => {
      const image = element.querySelector("img");
      const left = image.getBoundingClientRect().left - element.getBoundingClientRect().left;
      element.scrollLeft = element.scrollWidth;
      const right = image.getBoundingClientRect().right - (element.getBoundingClientRect().left + element.clientWidth);
      element.scrollLeft = 0;
      return { left, right };
    });
    assert(Math.abs(edges.left) < 2 && Math.abs(edges.right) < 2, "Both original image edges are reachable");
    await region.focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(() => document.querySelector("[data-actual-size]")?.scrollLeft > 0);
    assert(requests.includes(original));
    if (touch) await close.tap();
    else await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.waitForFunction((name) => document.activeElement?.getAttribute("aria-label") === name, label);
    assert.equal(await page.evaluate(() => scrollY), scrollBefore, `Restore the activation scroll offset at ${width}×${height}`);
    await trigger();
    assert.equal(await size.getAttribute("aria-pressed"), "false", "Reopen resets zoom");
    // A native close event is queued; a newer open must keep its image and focus.
    await opener.evaluate((link) => { link.parentElement.nextElementSibling.close(); link.click(); });
    await image.evaluate((element) => element.decode());
    await page.waitForTimeout(100);
    assert.equal(await image.count(), 1);
    assert(await close.evaluate((element) => element === document.activeElement));
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.deepEqual(exceptions, []);
    await page.close();
  }

  const scriptless = await browser.newPage({ javaScriptEnabled: false });
  await scriptless.route(/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort());
  await scriptless.goto(new URL(canonicalPath, base).href);
  await scriptless.getByRole("link", { name: label, exact: true }).press("Enter");
  await scriptless.waitForURL(new URL(original, base).href);
  await scriptless.close();

  const nearby = await browser.newPage();
  await nearby.goto(new URL("/projects/ivr-orchestrator-ivr-o", base).href);
  assert.equal(await nearby.getByRole("link", { name: /^Inspect screenshot/ }).count(), 3);
  const resourceRequests = [];
  nearby.on("request", (request) => resourceRequests.push(request.url()));
  await nearby.goto(new URL("/resources/animated-led-board-framer-component", base).href);
  assert.equal(await nearby.getByRole("link", { name: /Open animated demo/ }).count(), 1);
  assert.equal(await nearby.getByRole("link", { name: /^Inspect screenshot/ }).count(), 0);
  assert(resourceRequests.every((url) => !url.includes("IxPxsWllEWHZYPEiAwBwCLPx8.gif")));
  await nearby.close();

  console.log("Case media: phone, landscape, desktop, full-size opt-in, Escape, rapid reopen, original without JS and LED unchanged.");
} finally {
  await browser.close();
}
