import assert from "node:assert/strict";
import test from "node:test";
import {
  getNextSlideIndex,
  getSlideDurationSeconds,
  shouldAutoRotate,
} from "../src/carousel-logic";

test("carousel duration defaults to 30 seconds and stays in the supported range", () => {
  assert.equal(getSlideDurationSeconds(), 30);
  assert.equal(getSlideDurationSeconds(0), 30);
  assert.equal(getSlideDurationSeconds(20), 20);
  assert.equal(getSlideDurationSeconds(2), 5);
  assert.equal(getSlideDurationSeconds(150), 120);
});

test("manual and automatic navigation wrap in both directions", () => {
  assert.equal(getNextSlideIndex(0, 7, -1), 6);
  assert.equal(getNextSlideIndex(6, 7, 1), 0);
  assert.equal(getNextSlideIndex(2, 7, 1), 3);
  assert.equal(getNextSlideIndex(0, 0, 1), -1);
});

test("automatic rotation pauses for reduced motion and single-slide carousels", () => {
  assert.equal(shouldAutoRotate(7, false), true);
  assert.equal(shouldAutoRotate(7, true), false);
  assert.equal(shouldAutoRotate(1, false), false);
  assert.equal(shouldAutoRotate(0, false), false);
});
