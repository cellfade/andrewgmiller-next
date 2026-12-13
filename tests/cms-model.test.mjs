import assert from "node:assert/strict";
import test from "node:test";

import { articleBlocks, CmsValidationError, isSection, pathFor, readEntryContent, slugPattern, suggestSlug } from "../src/lib/cms/model.ts";

test("five supported sections have their intended paths", () => {
  assert.deepEqual(["projects", "resources", "engineering", "posts", "pages"].map((section) => [isSection(section), pathFor(section, "new-entry")]), [
    [true, "/projects/new-entry"],
    [true, "/resources/new-entry"],
    [true, "/design-engineering/new-entry"],
    [true, "/posts/new-entry"],
    [true, "/pages/new-entry"],
  ]);
  assert.equal(isSection("studio"), false);
  assert.equal(slugPattern.test("../../a"), false);
  assert.equal(slugPattern.test("legitimate-slug-3"), true);
});

test("signed-in forms still validate required content, field size and image sources", () => {
  const form = new FormData();
  assert.throws(() => readEntryContent(form), CmsValidationError);
  form.set("title", "  Project  ");
  form.set("body", "x".repeat(40_001));
  assert.throws(() => readEntryContent(form), /too long/);
  form.set("body", "Body");
  for (const cover of ["javascript:alert(1)", "data:image/png;base64,abc", "//example.com/cover.jpg", "http://example.com/a.jpg", "https://name:pw@example.com/a.png"]) {
    form.set("cover", cover);
    assert.throws(() => readEntryContent(form), /HTTPS/);
  }
  form.set("cover", "/source-assets/sample.png");
  assert.throws(() => readEntryContent(form), /Describe the cover/);
  form.set("coverAlt", "  A cover  ");
  const entry = readEntryContent(form);
  assert.equal(entry.title, "Project");
  assert.equal(entry.coverAlt, "A cover");
});

test("body blocks retain headings, text and lists without interpreting HTML", () => {
  assert.deepEqual(articleBlocks("## Heading\n\nText <em>as written</em>.\nSecond line.\n\n- One\n- Two"), [
    { kind: "heading", text: "Heading" },
    { kind: "paragraph", text: "Text <em>as written</em>.\nSecond line." },
    { kind: "list", items: ["One", "Two"] },
  ]);
});

test("suggested slugs are portable, bounded and do not end in punctuation", () => {
  assert.equal(suggestSlug("  Étude / Project #2! "), "etude-project-2");
  assert.equal(suggestSlug("🧭"), "");
  const bounded = suggestSlug("x".repeat(79) + " extra");
  assert.equal(bounded.length, 79);
  assert(slugPattern.test(bounded));
});
