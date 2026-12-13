import assert from "node:assert/strict";
import { test } from "node:test";
import { heldWordMs, heroFrames, heroWords } from "../src/lib/hero-motion.ts";

test("holds complete original Framer words in order before typed cycles", () => {
  assert.deepEqual(heroWords, ["software.", "apps.", "websites."]);
  const completed = heroFrames.filter(({ wordIndex, visibleCharacters }) => visibleCharacters === heroWords[wordIndex].length);
  assert.deepEqual(completed.map(({ wordIndex }) => heroWords[wordIndex]), heroWords);
  assert(completed.every(({ durationMs }) => durationMs === heldWordMs && durationMs >= 2300 && durationMs <= 2400));
  assert.equal(heroFrames[0].visibleCharacters, heroWords[0].length, "SSR starts with a complete word");
});

test("updates one glyph at a time, with a gap before typing each new word", () => {
  for (const [index, frame] of heroFrames.entries()) {
    const next = heroFrames[(index + 1) % heroFrames.length];
    assert(frame.durationMs >= 60);
    if (next.wordIndex !== frame.wordIndex) {
      assert.equal(frame.visibleCharacters, 0);
      assert.equal(next.visibleCharacters, 1);
      assert(frame.durationMs >= 260 && frame.durationMs <= 320);
    } else {
      assert.equal(Math.abs(next.visibleCharacters - frame.visibleCharacters), 1);
    }
  }
});
