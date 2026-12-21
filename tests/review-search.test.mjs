import test from "node:test";
import assert from "node:assert/strict";

import { normalizeSearch, rankSearch } from "../src/app/review/search/rank.ts";

const catalog = [
  { title: "Design Engineering", path: "/design-engineering", category: "Page", summary: "A collection of prototypes" },
  { title: "Aperture Shader Studio", path: "/work/aperture-shader-studio", category: "Design engineering", summary: "Client-side WebGL effects", aliases: ["Photo editor"] },
  { title: "IVR Orchestrator", path: "/work/ivr-orchestrator", category: "Work", summary: "Bulk editing for call prompts", aliases: ["RingCentral", "IVR-O"] },
  { title: "RingCentral Experience", path: "/work/rc", category: "Work", summary: "A companion project" },
];
const paths = (query) => rankSearch(catalog, query).map(({ path }) => path);

test("ranks exact titles and known aliases above partial matches", () => {
  assert.equal(paths("Design Engineering")[0], "/design-engineering");
  assert.deepEqual(paths("RingCentral"), ["/work/ivr-orchestrator", "/work/rc"]);
  assert.equal(paths("apert")[0], "/work/aperture-shader-studio");
});

test("uses public aliases and summary terms, requiring all query words", () => {
  assert.deepEqual(paths("studio WebGL"), ["/work/aperture-shader-studio"]);
  assert.deepEqual(paths("IVR–O"), ["/work/ivr-orchestrator"]);
  assert.deepEqual(paths("ringcentral shader"), []);
});

test("handles accents, empty input and misses", () => {
  assert.equal(normalizeSearch("  APérture & Shadér! "), "aperture shader");
  assert.deepEqual(paths("!!!"), []);
  assert.deepEqual(paths("other topic"), []);
  assert.equal(paths("ringcentrl")[0], "/work/ivr-orchestrator");
  assert.equal(paths("apertuer")[0], "/work/aperture-shader-studio");
  assert.deepEqual(paths("aperture wrong"), []);
  assert.deepEqual(paths(" ".repeat(120) + "Aperture"), []);
});

test("production cannot enable search with the local review flag", async () => {
  const { reviewAllowed } = await import("../src/app/review/access.ts");
  assert.equal(reviewAllowed({ VERCEL_ENV: "production", PORTFOLIO_REVIEW: "1", NODE_ENV: "development" }), false);
  assert.equal(reviewAllowed({ NODE_ENV: "production", PORTFOLIO_REVIEW: "1" }), false);
  assert.equal(reviewAllowed({ NODE_ENV: "development" }), false);
  assert.equal(reviewAllowed({ NODE_ENV: "development", PORTFOLIO_REVIEW: "1", VERCEL: "1" }), false);
  assert.equal(reviewAllowed({ NODE_ENV: "development", PORTFOLIO_REVIEW: "1" }), true);
  assert.equal(reviewAllowed({ VERCEL_ENV: "preview", NODE_ENV: "production" }), true);
});
