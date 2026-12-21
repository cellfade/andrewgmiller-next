import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { caseMediaEditorial } from "../src/data/case-media-editorial.ts";

const manifest = JSON.parse(readFileSync(new URL("../src/data/framer-media.json", import.meta.url), "utf8"));

test("CareGiver360 describes every published visual and names only its recording", () => {
  const slug = "creating-an-ai-chabot-ehr-platform";
  const gallery = manifest.galleries[slug];
  const editorial = caseMediaEditorial[slug];
  assert.equal(gallery.length, 6);
  assert.deepEqual(Object.keys(editorial), gallery);
  assert.deepEqual(Object.keys(editorial).filter(file => editorial[file].recording), gallery.filter(file => file.endsWith(".gif")));
  for (const details of Object.values(editorial)) {
    assert(details.alt.length >= 30);
    assert(details.caption || details.recording);
  }
});
