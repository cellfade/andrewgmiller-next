import assert from "node:assert/strict";
import test from "node:test";

import { submitContact } from "../src/lib/contact/submit.ts";

function message(fields = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    name: "  Sample Sender  ",
    email: "sender@example.test",
    message: "  Could we talk about a project?  ",
    ...fields,
  })) form.set(key, value);
  return form;
}

function fixture({ allowance = true, authorizationError = false, providerError = false } = {}) {
  const events = [];
  const adapters = {
    async authorize(email) {
      events.push(["authorize", email]);
      if (authorizationError) throw new Error("Fixture authorization store unavailable");
      return allowance;
    },
    async deliver(input) {
      events.push(["deliver", input]);
      if (providerError) throw new Error("Fixture did not acknowledge");
    },
    reportFailure() {
      events.push(["reportFailure"]);
    },
  };
  return { events, adapters };
}

test("confirms acceptance, not delivery, after authorization and a transport acknowledgement", async () => {
  const { events, adapters } = fixture();
  const result = await submitContact(message(), adapters);
  assert.deepEqual(result, {
    status: "accepted",
    message: "Thanks. Your message was accepted for delivery.",
  });
  assert.deepEqual(events, [
    ["authorize", "sender@example.test"],
    ["deliver", { name: "Sample Sender", email: "sender@example.test", message: "Could we talk about a project?" }],
  ]);
});

test("never reaches a dependency for invalid or filtered input and provides a fallback when disabled", async () => {
  const { events, adapters } = fixture();
  const invalid = await submitContact(message({ email: "not-an-email" }), adapters);
  assert.equal(invalid.status, "invalid");
  assert.ok(invalid.issues.email);
  const filtered = await submitContact(message({ website: "filled" }), adapters);
  const missing = await submitContact(message(), null);
  assert.deepEqual(filtered, missing);
  assert.equal(missing.status, "unavailable");
  assert.match(missing.message, /email me directly/i);
  assert.deepEqual(events, []);
});

test("rate denial and authorization-store error cannot forward a message", async () => {
  const denied = fixture({ allowance: false });
  const limited = await submitContact(message(), denied.adapters);
  assert.equal(limited.status, "limited");
  assert.match(limited.message, /email me directly/i);
  assert.deepEqual(denied.events.map(([name]) => name), ["authorize"]);

  const failed = fixture({ authorizationError: true });
  const unavailable = await submitContact(message(), failed.adapters);
  assert.equal(unavailable.status, "unavailable");
  assert.deepEqual(failed.events.map(([name]) => name), ["authorize", "reportFailure"]);
});

test("a missing transport acknowledgement returns a direct-email fallback without retrying", async () => {
  const { events, adapters } = fixture({ providerError: true });
  const result = await submitContact(message(), adapters);
  assert.equal(result.status, "unavailable");
  assert.match(result.message, /couldn’t confirm/i);
  assert.match(result.message, /email me directly/i);
  assert.deepEqual(events.map(([name]) => name), ["authorize", "deliver", "reportFailure"]);
});
