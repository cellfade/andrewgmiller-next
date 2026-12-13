import assert from "node:assert/strict";
import test from "node:test";
import { compareInventory, sitemapPaths } from "../scripts/check-framer-inventory.mjs";

const location = (url) => `<url><loc>${url}</loc></url>`;
const sitemap = (...paths) => `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => location("https://andrewgmiller.com" + path)).join("")}</urlset>`;

test("parses public canonical paths and rejects unrelated, empty or malformed input", () => {
  assert.deepEqual(sitemapPaths(sitemap("/", "/work/a", "/work/a")), ["/", "/work/a"]);
  for (const invalid of ["<html></html>", sitemap("/"), sitemap("/", "/work/a?q=1"), sitemap("/", "//elsewhere.example"), `<urlset>${location("https://example.com/")}</urlset>`]) {
    assert.throws(() => sitemapPaths(invalid));
  }
});

test("does not mistake extra candidate routes for coverage of missing Framer paths", () => {
  assert.deepEqual(compareInventory(["/", "/work/a", "/work/b"], ["/", "/work/a", "/posts/c"]),
    { missing: ["/work/b"], mapped: [], invalid: [], added: ["/posts/c"] });
});

test("allows only explicit single-hop mappings to existing non-home pages", () => {
  const maybe = ["/", "/old/a", "/old/b", "/old/c", "/old/d"];
  const current = ["/", "/new/a", "/old/d"];
  assert.deepEqual(compareInventory(maybe, current, {
    "/old/a": "/new/a", "/old/b": "/", "/old/c": "/old/a", "/old/d": "/new/a", "/unknown": "/new/a",
  }), { missing: [], mapped: ["/old/a", "/old/b", "/old/c"], invalid: ["/old/b", "/old/c", "/old/d", "/unknown"], added: ["/new/a"] });
});
