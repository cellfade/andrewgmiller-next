import assert from "node:assert/strict";
import { chromium } from "playwright";
const base=new URL(process.argv[2]??"http://127.0.0.1:3001");
if (!["http:","https:"].includes(base.protocol)||base.username||base.password||base.search||base.hash||base.pathname!=="/") throw new Error("Provide the clean staging origin");
const browser=await chromium.launch({executablePath:process.env.PORTFOLIO_CHROMIUM_PATH||undefined});
try {
 for(const [width,scheme] of [[320,"light"],[390,"dark"],[1440,"light"]]){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:scheme,reducedMotion:"reduce",hasTouch:width<500});
  const page=await context.newPage();
  const url=(path)=>new URL(path,base).href;
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const response=await page.goto(url("/review?version=a"),{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200);
  assert.match(response.headers()["x-robots-tag"],/noindex/);
  assert.match(response.headers()["cache-control"],/no-store/);
  for(const [version,name] of [["b","Evidence first"],["c","Engineering lab"],["a","Baseline"]]){
    const tab=page.getByRole("link",{name:`Version ${version.toUpperCase()}: ${name}`});
    const size=await tab.boundingBox();assert(size.width>=44&&size.height>=44,"version target");
    await tab.focus();await page.keyboard.press("Enter");
    await page.waitForURL(url(`/review?version=${version}`));
    await page.waitForFunction(()=>document.querySelector('[aria-label="Portfolio versions"] a[aria-current="page"]')?.href===location.href);
    assert.equal(await tab.evaluate(el=>el===document.activeElement),true,"retain focus");
    await page.getByText("Andrew Miller",{exact:true}).waitFor({state:"visible"});
    assert.equal(await page.getByRole("link",{name:"Contact Andrew"}).getAttribute("href"),"/contact");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no overflow");
    if(version==="b"){
      await page.getByText("Why it mattered",{exact:true}).click();
      await page.getByRole("link",{name:"Open the published case study"}).waitFor({state:"visible"});
      assert.equal(await page.getByRole("link",{name:"Read the case study"}).getAttribute("href"),"/work/ivr-orchestrator-ivr-o");
    }
    if(version==="c"){
      await page.getByRole("link",{name:"Try the split view",exact:true}).click();
      await page.waitForURL(/#lab-heading$/);
      assert(await page.locator("#lab-heading").evaluate(el=>el.getBoundingClientRect().top>=60));
      const slider=page.getByRole("slider",{name:"Show treatment"});
      await slider.focus();await page.keyboard.press("ArrowRight");assert.equal(await slider.inputValue(),"55");
      await page.getByRole("button",{name:"Reset",exact:true}).click();assert.equal(await slider.inputValue(),"50");
    }
  }
  await page.goBack();await page.waitForURL(url("/review?version=c#lab-heading"));
  await page.goForward();await page.waitForURL(url("/review?version=a"));

  await page.setViewportSize({width,height:620});
  const activeLink = (version) => page.getByRole("link", { name: new RegExp(`^Version ${version}:`) });
  const waitActive = async (version) => {
    await page.waitForFunction((version) =>
      document.querySelector('[aria-label="Portfolio versions"] a[aria-current="page"]')?.getAttribute("href") === `/review?version=${version}`,version);
  };
  const waitAt = (top) => page.waitForFunction((top) => Math.abs(window.scrollY - top) <= 2, top);
  await waitActive("a");
  await page.evaluate(() => document.fonts.ready);
  const evidenceTab = activeLink("B");
  const previousPosition = await evidenceTab.evaluate((link) => {
    window.scrollTo({ top:330, behavior:"instant" });
    link.focus({ preventScroll:true });
    return window.scrollY;
  });
  assert(previousPosition>120,"start a selection well below the introduction");
  await page.keyboard.press("Enter");
  await page.waitForURL(url("/review?version=b"));
  await waitActive("b");
  await waitAt(0);
  assert.equal(await evidenceTab.evaluate(el=>el===document.activeElement),true,"retain focus on scrolled selection");
  await page.goBack();await page.waitForURL(url("/review?version=a"));
  await waitActive("a");
  await waitAt(previousPosition);
  await page.goForward();await page.waitForURL(url("/review?version=b"));
  await waitActive("b");
  await waitAt(0);
  await page.getByRole("link",{name:"Contact Andrew"}).click();await page.waitForURL(url("/contact"));
  await page.getByRole("heading",{level:1,name:"Contact"}).waitFor({state:"visible"});
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(`PASS ${width}px ${scheme}: deep switch, scroll history, case, lab and contact (simulated UAT)`);
 }
 for(const mode of ["no-preference","reduce"]){
  const page=await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:mode});
  await page.goto(new URL("/review?version=c",base).href);
  const button=page.getByRole("link",{name:"Try the split view",exact:true});
  const duration=await button.evaluate(el=>getComputedStyle(el).transitionDuration);
  if(mode==="reduce") assert(duration.split(",").every(value=>Number.parseFloat(value)<=.001), "reduced-motion snaps feedback");
  else assert.equal(duration,"0.12s, 0.14s");
  const box=await button.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  if(mode==="no-preference") await page.waitForFunction(el=>{
    const v=getComputedStyle(el).transform;
    return v!=="none"&&Math.abs(new DOMMatrix(v).a-.98)<.002;
  },await button.elementHandle());
  else assert.equal(await button.evaluate(el=>getComputedStyle(el).transform),"none");
  await page.mouse.up();
  await page.waitForURL(/#lab-heading$/);
  await page.waitForFunction(el=>getComputedStyle(el).transform==="none",await button.elementHandle());
  await page.close();
  console.log(`PASS pointer feedback / ${mode}: press, release and hash navigation`);
 }
} finally { await browser.close(); }
