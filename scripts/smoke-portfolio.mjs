import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { compareInventory, sitemapPaths } from "./check-framer-inventory.mjs";

const target = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const required = ["/", "/about", "/contact", "/design-engineering", "/projects", "/resources", "/stack", "/work"];
const request = (path) =>
  fetch(new URL(path, target), {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });

const sitemapResponse = await request("/sitemap.xml");
assert.equal(sitemapResponse.status, 200, "sitemap HTTP status");
const paths = sitemapPaths(await sitemapResponse.text());
const baseline = await readFile(new URL("../tests/fixtures/framer-public-sitemap.xml", import.meta.url), "utf8");
const legacyPaths = sitemapPaths(baseline);
const { missing: missingLegacyPaths } = compareInventory(legacyPaths, paths);
assert.equal(missingLegacyPaths.length, 0, `Missing Framer migration paths: ${missingLegacyPaths.join(", ")}`);
for (const path of required) assert(paths.includes(path), `Sitemap is missing ${path}`);
assert(paths.some((path) => path.startsWith("/projects/")), "Sitemap is missing legacy project details");
assert(paths.some((path) => path.startsWith("/resources/")), "Sitemap is missing legacy resource details");
assert(!paths.some((path) => path.startsWith("/studio")), "Private studio must not be in sitemap");

for (let start = 0; start < paths.length; start += 5) {
  await Promise.all(
    paths.slice(start, start + 5).map(async (path) => {
      const res = await request(path);
      assert.equal(res.status, 200, `HTTP status for ${path}`);
      assert.match(res.headers.get("content-type") ?? "", /^text\/html/, `HTML for ${path}`);
      await res.text();
    }),
  );
}

const retiredRingCentral = await request("/projects/ivr-orchestrator-ringcentral-krispy-kreme");
assert.equal(retiredRingCentral.status, 308, "Retired RingCentral case URL redirects");
assert.equal(retiredRingCentral.headers.get("location"), "/work/ivr-orchestrator-ivr-o");
const ringCentral = await request(retiredRingCentral.headers.get("location"));
assert.equal(ringCentral.status, 200, "RingCentral redirect lands on a readable case study");
await ringCentral.text();

const missing = await request("/__portfolio-smoke-missing__");
assert.equal(missing.status, 404, "Unrecognized URL must return HTTP 404");
const body = await missing.text();
assert.match(body, /<h1\b[^>]*>.*?(doesn.t exist|not found|no longer exists|moved|lost)/is, "Custom 404 heading");
for (const href of ["/", "/projects", "/resources", "/contact"]) {
  assert(body.includes(`href="${href}"`), `404 recovery link missing: ${href}`);
}

const studio = await request("/studio");
assert.equal(studio.status, 200, "Studio has a usable signed-out screen");
assert.match(studio.headers.get("x-robots-tag") ?? "", /noindex/i, "Studio must not be indexed");
assert.match(studio.headers.get("cache-control") ?? "", /no-store/i, "Studio must not be cached");
assert.equal(studio.headers.get("x-frame-options"), "DENY", "Studio must not be framed");
await studio.text();
const draft = await request("/studio/preview/00000000-0000-0000-0000-000000000000");
assert.equal(draft.status, 404, "Signed-out draft URLs must not disclose content");
assert.match(draft.headers.get("x-robots-tag") ?? "", /noindex/i, "Draft preview must not be indexed");
assert.match(draft.headers.get("cache-control") ?? "", /no-store/i, "Draft preview must not be cached");
await draft.text();

console.log(`Verified ${paths.length} public sitemap routes, all ${legacyPaths.length} pinned Framer URLs and the custom HTTP 404.`);
