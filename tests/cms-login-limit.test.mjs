import assert from "node:assert/strict";
import test from "node:test";
import { studioClientPrefix, studioDevelopmentAttempt, studioLoginBucket, studioLoginWindowMs } from "../src/lib/cms/login-limit.ts";

test("buckets IPv4 and normalizes an IPv6 /64 without relying on a forwarding chain", () => {
  assert.equal(studioClientPrefix("192.0.2.7"), "192.0.2.7");
  assert.equal(studioClientPrefix("::FFFF:192.0.2.7"), "192.0.2.7");
  assert.equal(studioClientPrefix("2001:0DB8:ABCD:0:2::1"), "2001:db8:abcd:0::/64");
  assert.equal(studioClientPrefix("2001:db8:abcd::9"), "2001:db8:abcd:0::/64");
  assert.equal(studioClientPrefix("2001:db8:abcd:12::9"), "2001:db8:abcd:12::/64");
  for (const raw of [null, "", " 192.0.2.7", "192.0.2.7, 198.51.100.9", "::1%eth0", "not-an-address"]) {
    assert.equal(studioClientPrefix(raw), null);
  }
});

test("stores opaque, key-scoped bucket identifiers", () => {
  const id = studioLoginBucket("192.0.2.7", "fixture-key");
  assert.match(id, /^[a-f0-9]{64}$/);
  assert.equal(id, studioLoginBucket("192.0.2.7", "fixture-key"));
  assert.notEqual(id, studioLoginBucket("192.0.2.8", "fixture-key"));
  assert.notEqual(id, studioLoginBucket("192.0.2.7", "another-fixture-key"));
});

test("the development window allows five attempts and then resets at expiry", () => {
  const start = 1000;
  for (let i = 0; i < 5; i += 1) assert.equal(studioDevelopmentAttempt(start), "allowed");
  assert.equal(studioDevelopmentAttempt(start + 1), "limited");
  assert.equal(studioDevelopmentAttempt(start + studioLoginWindowMs - 1), "limited");
  assert.equal(studioDevelopmentAttempt(start + studioLoginWindowMs), "allowed");
});
