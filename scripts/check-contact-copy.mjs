import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const url = new URL("/contact", origin).href;
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const button = (page) => page.getByRole("button", { name: "Copy email", exact: true });
const status = (page) => page.getByRole("status").filter({ hasText: /email address copied|couldn’t copy/i });
async function setClipboard(context, behavior) {
  await context.addInitScript((mode) => {
    window.copyTest = [];
    let count = 0;
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: async (value) => {
        const index = count++;
        window.copyTest.push(value);
        if (mode === "race" && index === 0) {
          await new Promise((r) => setTimeout(r, 650));
          throw new DOMException("Outdated denial", "NotAllowedError");
        }
        if (mode === "denied") throw new DOMException("Denied", "NotAllowedError");
      },
    } });
  }, behavior);
}

try {
  const actual = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const real = await actual.newPage();
  await real.goto(url);
  const expected = (await real.locator('a[href^="mailto:"]').last().getAttribute("href")).replace(/^mailto:/, "");
  await button(real).click();
  await status(real).waitFor();
  assert.equal(await real.evaluate(() => navigator.clipboard.readText()), expected);
  await actual.close();

  const pointer = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await setClipboard(pointer, "race");
  const desk = await pointer.newPage();
  assert.equal((await desk.goto(url)).status(), 200);
  const mail = desk.locator('a[href^="mailto:"]').last();
  const address = (await mail.getAttribute("href")).replace(/^mailto:/, "");
  const controls = button(desk);
  await controls.click();
  await controls.click();
  await status(desk).waitFor();
  assert.match(await status(desk).innerText(), /Email address copied/);
  await desk.waitForFunction(() => window.copyTest.length === 2);
  assert.deepEqual(await desk.evaluate(() => window.copyTest), [address, address]);
  await desk.waitForTimeout(680);
  assert.match(await status(desk).innerText(), /Email address copied/, "Older denial cannot overwrite the latest success");
  assert.equal(await controls.evaluate(el => el === document.activeElement), true);
  await pointer.close();

  const mobile = await browser.newContext({ viewport: { width: 320, height: 820 }, reducedMotion: "reduce", hasTouch: true, isMobile: true });
  await setClipboard(mobile, "denied");
  const phone = await mobile.newPage();
  await phone.goto(url);
  await button(phone).focus();
  await phone.keyboard.press("Enter");
  await status(phone).waitFor();
  assert.match(await status(phone).innerText(), /select the address/i);
  assert.equal((await phone.locator('a[href^="mailto:"]').last().getAttribute("href")), `mailto:${address}`);
  assert.equal(await button(phone).getAttribute("data-pointer"), null);
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await mobile.close();

  const nojs = await browser.newContext({ javascriptEnabled: false });
  const fallback = await nojs.newPage();
  // Also drop application scripts: portable headless revisions can reuse
  // process-level emulation settings after another context has closed.
  await fallback.route(/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort());
  const serverHtml = await (await fallback.request.get(url)).text();
  assert.equal(serverHtml.includes("Copy email"), false, "Server HTML exposes direct email but no inert copy control");
  await fallback.goto(url);
  assert.equal(await button(fallback).count(), 0);
  assert.equal(await fallback.locator('a[href^="mailto:"]').last().isVisible(), true);
  await nojs.close();
  console.log("Contact copy: success, interruption, rejection, keyboard, narrow reduced motion and no-JS direct email.");
} finally {
  await browser.close();
}
