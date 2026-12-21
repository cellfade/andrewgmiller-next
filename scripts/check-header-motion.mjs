import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
  throw new Error("Provide a clean candidate origin.");
}
const browser = await chromium.launch({ executablePath: process.env.PORTFOLIO_CHROMIUM_PATH || undefined });
const toggle = (page) => page.getByRole("button", { name: /^(?:Open|Close) navigation menu$/ });
const menu = (page) => page.getByRole("navigation", { name: "Portfolio navigation" });
const layer = (page, id) => page.locator(`[id="${id}"]`);
const state = async (page, open) => {
  await page.waitForFunction((open) =>
    document.querySelector('button[aria-controls][aria-label$="navigation menu"]')?.getAttribute("aria-expanded") === String(open), open);
};
const activeMotion = (panel) => panel.evaluate((el) => el.getAnimations().some((animation) => animation.playState === "running"
  && Number(animation.effect?.getComputedTiming().endTime ?? 0) > 1));

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: "no-preference" });
  await page.goto(base.href);
  const id = await toggle(page).getAttribute("aria-controls");
  assert(id);
  const panel = layer(page, id);
  assert.equal(await menu(page).count(), 0, "Closed menu is excluded from the accessible tree");
  assert.equal(await panel.evaluate((el) => el.inert), true);

  await toggle(page).click();
  await state(page, true);
  assert.equal(await panel.evaluate((el) => el.inert), false, "Links become actionable on open, not after the animation");
  assert.match(await panel.evaluate((el) => getComputedStyle(el).transitionDuration), /0\.165s/,
    "Pointer open uses the intended short duration");
  assert.match(await panel.evaluate((el) => getComputedStyle(el).transformOrigin), /198px 0px$/);
  await page.keyboard.press("Escape");
  await state(page, false);
  assert.equal(await panel.evaluate((el) => getComputedStyle(el).visibility), "hidden");
  assert.equal(await activeMotion(panel), false, "Escape must not leave a visual exit");
  assert.equal(await toggle(page).evaluate((el) => document.activeElement === el), true);

  await page.keyboard.press("Enter");
  await state(page, true);
  assert.equal(await activeMotion(panel), false, "Keyboard-open is immediate");
  await page.keyboard.press("Tab");
  assert.equal(await menu(page).getByRole("link", { name: "Work", exact: true }).evaluate((el) => el === document.activeElement), true);
  await menu(page).getByRole("link", { name: "Contact", exact: true }).focus();
  await page.keyboard.press("Tab");
  await state(page, false);
  assert.equal(await menu(page).count(), 0, "Tab leaves without a focus trap");

  // Sample motion during repeated pointer reversals, without waiting between
  // clicks for the prior effect to finish.
  const reversals = await toggle(page).evaluate(async (button) => {
    const nav = document.getElementById(button.getAttribute("aria-controls"));
    const pauseFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const click = () => button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    const reads = [];
    for (let i = 0; i < 5; i++) {
      click();
      await pauseFrame();
      await pauseFrame();
      reads.push({
        open: button.getAttribute("aria-expanded") === "true",
        inert: nav.inert,
        opacity: Number(getComputedStyle(nav).opacity),
        pointerEvents: getComputedStyle(nav).pointerEvents,
      });
    }
    return reads;
  });
  assert.deepEqual(reversals.map(({ open }) => open), [true, false, true, false, true]);
  assert(reversals.every(({ open, inert, pointerEvents }) => inert !== open && pointerEvents === (open ? "auto" : "none")));
  assert(reversals.some(({ opacity }) => opacity > 0 && opacity < 1), "Sampled a real intermediate visual state");

  await page.mouse.click(12, 110);
  await state(page, false);
  assert.equal(await panel.evaluate((el) => el.inert && getComputedStyle(el).pointerEvents === "none"), true, "Outside dismissal doesn't block background input");
  await panel.waitFor({ state: "hidden" });
  await page.close();

  for (const motion of ["no-preference", "reduce"]) {
    const phone = await browser.newPage({ viewport: { width: 320, height: 450 }, hasTouch: true, isMobile: true, reducedMotion: motion, colorScheme: "dark" });
    await phone.goto(base.href);
    const mobileId = await toggle(phone).getAttribute("aria-controls");
    const mobilePanel = layer(phone, mobileId);
    await toggle(phone).tap();
    await state(phone, true);
    if (motion === "reduce") {
      const assertStatic = async (open) => {
        const snapshot = await mobilePanel.evaluate((el) => {
          const style = getComputedStyle(el);
          return {
            transform: style.transform,
            transition: style.transitionProperty,
            visibility: style.visibility,
            opacity: style.opacity,
            inert: el.inert,
            animations: el.getAnimations().length,
          };
        });
        assert.deepEqual(snapshot, {
          transform: "none", transition: "none",
          visibility: open ? "visible" : "hidden", opacity: open ? "1" : "0",
          inert: !open, animations: 0,
        }, "Reduced motion must not start a transition, even for a single frame");
      };
      await assertStatic(true);
      await toggle(phone).tap();
      await state(phone, false);
      await assertStatic(false);
      await toggle(phone).tap();
      await state(phone, true);
      await assertStatic(true);
    }
    const dimensions = await mobilePanel.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return { left: rect.left, right: rect.right, bottom: rect.bottom, width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth };
    });
    assert(dimensions.left >= 0 && dimensions.right <= dimensions.width && dimensions.bottom <= dimensions.height && dimensions.scrollWidth <= dimensions.width);
    const appearance = phone.getByRole("combobox", { name: "Appearance", exact: true });
    await appearance.selectOption("light");
    assert.equal(await phone.locator("html").getAttribute("data-theme"), "light");
    assert.equal(await toggle(phone).getAttribute("aria-expanded"), "true");
    await menu(phone).getByRole("link", { name: "Work", exact: true }).tap();
    await phone.waitForURL(new URL("/work", base).href);
    await state(phone, false);
    await toggle(phone).tap();
    await state(phone, true);
    assert.equal(await menu(phone).getByRole("link", { name: "Work", exact: true }).getAttribute("aria-current"), "page");
    await phone.close();
  }
  // At 320px high the panel itself scrolls. Reopening after Escape must
  // present the first destinations without waiting for another focus change.
  const compact = await browser.newPage({ viewport: { width: 320, height: 320 }, reducedMotion: "reduce" });
  await compact.goto(base.href);
  await toggle(compact).focus();
  await compact.keyboard.press("Enter");
  await state(compact, true);
  const compactMenu = menu(compact);
  const last = compactMenu.getByRole("link", { name: "Contact", exact: true });
  for (let index = 0; index < 8 && !await last.evaluate((link) => link === document.activeElement); index++) {
    await compact.keyboard.press("Tab");
  }
  assert.equal(await last.evaluate((link) => link === document.activeElement), true);
  assert(await compactMenu.evaluate((nav) => nav.scrollTop > 0), "Compact menu actually scrolled to its last item");
  await compact.keyboard.press("Escape");
  await state(compact, false);
  assert.equal(await toggle(compact).evaluate((button) => button === document.activeElement), true);
  await compact.keyboard.press("Enter");
  await state(compact, true);
  const freshMenu = await compactMenu.evaluate((nav) => {
    const panel = nav.getBoundingClientRect();
    const first = nav.querySelector("a").getBoundingClientRect();
    return nav.scrollTop === 0 && first.top >= panel.top && first.bottom <= panel.bottom;
  });
  assert(freshMenu, "Reopened compact menu must show Work before another Tab");
  await compact.close();

  for (const [width, height] of [[320, 480], [768, 720], [1440, 900]]) {
    const skipPage = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    await skipPage.goto(new URL("/contact", base).href);
    const skipLink = skipPage.getByRole("link", { name: "Skip to content" });
    await skipPage.keyboard.press("Tab");
    assert.equal(await skipLink.evaluate((el) => el === document.activeElement), true, "Skip link is the first focus stop");
    await skipPage.keyboard.press("Enter");
    await skipPage.waitForURL(new URL("/contact#main-content", base).href);
    const landing = await skipPage.locator("#main-content").evaluate((main) => ({
      focused: main === document.activeElement,
      headerBottom: main.previousElementSibling.getBoundingClientRect().bottom,
      mainTop: main.getBoundingClientRect().top,
      headingTop: main.querySelector("h1").getBoundingClientRect().top,
    }));
    assert.equal(landing.focused, true, "Native skip link moves focus to the main landmark");
    assert(landing.mainTop >= landing.headerBottom - 1 && landing.headingTop >= landing.headerBottom,
      `Skip target must clear the sticky header at ${width}px: ${JSON.stringify(landing)}`);
    await skipPage.close();
  }

  console.log("Header: source-aligned toggle, immediate keyboard and reduced motion, reversible pointer transitions, focus recovery, visible skip landing, theme access and 320px navigation.");
} finally {
  await browser.close();
}
