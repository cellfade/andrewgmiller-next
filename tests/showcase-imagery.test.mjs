import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const manifest = JSON.parse(readFileSync(new URL("../src/data/framer-media.json", import.meta.url), "utf8"));
const showcase = JSON.parse(readFileSync(new URL("../src/data/showcase-imagery.json", import.meta.url), "utf8"));
const images = manifest.galleries[showcase.slug];

test("showcase source headings preserve article sequence and every figure belongs to one group", () => {
  assert.equal(images.length, 28);
  const positions = showcase.groups.map(({ startsAt }) => images.indexOf(startsAt));
  assert.deepEqual(positions, [0, 1, 7, 13, 17, 21]);
  assert.deepEqual(showcase.groups.map(({ heading }) => heading), [
    null, "Consumer Funnel Re-design", "CSR SMS Functionality Workflow", "MSP Dashboard Re-design",
    "IVR Orchestrator (RingCentral)", "Extras!",
  ]);
  assert.deepEqual(positions.flatMap((position, index) => images.slice(position, positions[index + 1] ?? images.length)), images);
});

test("all five showcase recordings have unique editorial names and descriptive stills", () => {
  const entries = Object.entries(showcase.media);
  assert.deepEqual(entries.map(([id]) => id), images, "Every showcased figure needs an editorial text alternative");
  const descriptors = entries.filter(([, value]) => value.recording);
  const sources = images.filter((id) => id.endsWith(".gif"));
  assert.equal(sources.length, 5);
  assert.deepEqual(descriptors.map(([id]) => id), sources);
  assert.equal(new Set(descriptors.map(([, { recording }]) => recording)).size, sources.length);
  for (const [id, descriptor] of entries) {
    assert(images.includes(id), `Description must point to a showcased asset: ${id}`);
    assert(descriptor.alt.trim().length > 20, `Missing substantive text alternative for ${id}`);
  }
});
