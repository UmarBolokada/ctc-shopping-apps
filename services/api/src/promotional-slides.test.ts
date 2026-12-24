import assert from "node:assert/strict";
import test from "node:test";
import {
  assertActiveSlideCapacity,
  isValidAdminToken,
  MAX_ACTIVE_PROMOTIONAL_SLIDES,
  SlideLimitError,
  slideInput,
} from "./promotional-slides";

test("promotional slides default to a 30 second duration and stay inactive", () => {
  const parsed = slideInput.parse({ title: "Discover your signature scent" });
  assert.equal(parsed.durationSeconds, 30);
  assert.equal(parsed.active, false);
  assert.equal(parsed.imageUrl, "");
});

test("promotional slide durations are limited to 5 through 120 seconds", () => {
  assert.equal(slideInput.safeParse({ title: "Valid", durationSeconds: 5 }).success, true);
  assert.equal(slideInput.safeParse({ title: "Valid", durationSeconds: 120 }).success, true);
  assert.equal(slideInput.safeParse({ title: "Invalid", durationSeconds: 4 }).success, false);
  assert.equal(slideInput.safeParse({ title: "Invalid", durationSeconds: 121 }).success, false);
});

test("slide destinations allow HTTPS and safe relative routes only", () => {
  assert.equal(slideInput.safeParse({ title: "HTTPS", destinationUrl: "https://example.com" }).success, true);
  assert.equal(slideInput.safeParse({ title: "Route", destinationUrl: "/shop" }).success, true);
  assert.equal(slideInput.safeParse({ title: "HTTP", destinationUrl: "http://example.com" }).success, false);
  assert.equal(slideInput.safeParse({ title: "Protocol", destinationUrl: "javascript:alert(1)" }).success, false);
  assert.equal(slideInput.safeParse({ title: "Protocol-relative", destinationUrl: "//example.com" }).success, false);
});

test("active promotional slides are capped at seven", () => {
  assert.equal(MAX_ACTIVE_PROMOTIONAL_SLIDES, 7);
  assert.doesNotThrow(() => assertActiveSlideCapacity(6, true));
  assert.throws(() => assertActiveSlideCapacity(7, true), SlideLimitError);
  assert.doesNotThrow(() => assertActiveSlideCapacity(7, false));
});

test("admin tokens require a configured secret and an exact match", () => {
  const configured = "a".repeat(64);
  assert.equal(isValidAdminToken(configured, configured), true);
  assert.equal(isValidAdminToken(configured, `${configured}x`), false);
  assert.equal(isValidAdminToken(configured, "wrong"), false);
  assert.equal(isValidAdminToken(undefined, configured), false);
});
