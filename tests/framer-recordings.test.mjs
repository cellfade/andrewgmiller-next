import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("src/data/framer-media.json", root), "utf8"));
const assetRoot = "public/source-assets/";
const recordingRoot = `${assetRoot}recordings/`;
const originalDemo = "IxPxsWllEWHZYPEiAwBwCLPx8.gif";
const led = "animated-led-board-framer-component";
const read = (path) => readFileSync(new URL(path, root));
const tracked = new Set(execFileSync("git", ["ls-files", "-z", "--", "public"], {
  cwd: fileURLToPath(root), encoding: "utf8",
}).split("\0").filter(Boolean));

test("every published recording has exactly one tracked WebP and MP4 derivative", () => {
  const expected = new Set();
  for (const [gallery, sources] of Object.entries(manifest.galleries)) {
    assert.equal(new Set(sources).size, sources.length, `Duplicate source in ${gallery}`);
    for (const source of sources.filter((name) => name.endsWith(".gif"))) {
      assert.match(source, /^[A-Za-z\d]+\.gif$/);
      const { width, height } = manifest.media[source] ?? {};
      assert(width > 0 && height > 0, `Missing source dimensions for ${source}`);
      const stem = source.slice(0, -4);
      const still = `${recordingRoot}${stem}.webp`;
      const video = `${recordingRoot}${stem}.mp4`;
      expected.add(still);
      expected.add(video);
      assert(tracked.has(still), `Still is not tracked: ${still}`);
      assert(tracked.has(video), `Recording is not tracked: ${video}`);
      const webp = read(still);
      assert.equal(webp.toString("ascii", 0, 4), "RIFF");
      assert.equal(webp.toString("ascii", 8, 12), "WEBP");
      assert.equal(read(video).toString("ascii", 4, 8), "ftyp");
      assert(!tracked.has(`${assetRoot}${source}`), `Archived original must not be public: ${source}`);
    }
  }
  assert.deepEqual(new Set([...tracked].filter((path) => path.startsWith(recordingRoot))), expected,
    "Recorded derivatives must all be used and the directory must not contain archived originals or bundles");
});

test("the LED banner does not reappear as a recording and its deliberate GIF stays public", () => {
  assert.deepEqual(manifest.galleries[led], ["jgCFKtPzAFUfXs8XKen3qlQojHo.gif", "BITPAIfgQ5TTXWwoJaFJtSLce8w.png"]);
  assert(tracked.has(`${assetRoot}animated-led-board-poster.webp`));
  assert(tracked.has(`${assetRoot}${originalDemo}`));
  assert.match(read(`${assetRoot}${originalDemo}`).toString("ascii", 0, 6), /^GIF8[79]a$/);
});
