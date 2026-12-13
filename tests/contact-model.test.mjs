import assert from "node:assert/strict";
import test from "node:test";

import { validateContact } from "../src/lib/contact/model.ts";

function form(values) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

test("accepts and trims normal contact data", () => {
  assert.deepEqual(validateContact(form({
    name: "  Sample Sender ", email: " test@example.com ", message: "  I would like to talk about a new project. ", website: "",
  })), {
    kind: "valid",
    input: { name: "Sample Sender", email: "test@example.com", message: "I would like to talk about a new project." },
  });
});
test("returns all field errors without sending a message", () => {
  const input = validateContact(form({ name: "X", email: "not-an-email", message: "short" }));
  assert.equal(input.kind, "invalid");
  assert.deepEqual(Object.keys(input.issues), ["name", "email", "message"]);
});
test("rejects filled honeypot and over-length content", () => {
  assert.equal(validateContact(form({ website: "https://example.com" })).kind, "filtered");
  const input = validateContact(form({ name: "Sample Sender", email: "test@example.com", message: "x".repeat(3001) }));
  assert.equal(input.kind, "invalid");
  assert.ok(input.issues.message);
});
