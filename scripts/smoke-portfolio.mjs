import assert from "node:assert/strict";

const target = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
const required = ["/", "/about", "/contact", "/design-engineering", "/projects", "/resources", "/stack", "/work"];
const request = (path) =>
  fetch(new URL(path, target), {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });

const sitemapResponse = await request("/sitemap.xml");
assert.equal(sitemapResponse.status, 200, "sitemap HTTP status");
const sitemap = await sitemapResponse.text();
const paths = [...new Set(
  Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url).pathname),
)];
for (const path of required) assert(paths.includes(path), `Sitemap is missing ${path}`);
assert(paths.some((path) => path.startsWith("/work/")), "Sitemap is missing current Framer detail URLs");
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

const missing = await request("/__portfolio-smoke-missing__");
assert.equal(missing.status, 404, "Unrecognized URL must return HTTP 404");
const body = await missing.text();
assert.match(body, /<h1\b[^>]*>.*?(doesn.t exist|not found|no longer exists|moved|lost)/is, "Custom 404 heading");
for (const href of ["/", "/projects", "/resources", "/contact"]) {
  assert(body.includes(`href="${href}"`), `404 recovery link missing: ${href}`);
}

console.log(`Verified ${paths.length} public sitemap routes and the custom HTTP 404.`);
