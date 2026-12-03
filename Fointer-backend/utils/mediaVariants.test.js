import assert from "node:assert/strict";
import test from "node:test";
import {
  pickVariantWidth,
  variantKeyFor,
} from "./mediaVariants.js";

test("variantKeyFor builds webp sibling keys", () => {
  assert.equal(
    variantKeyFor("fointer/posts/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.jpg", 720),
    "fointer/posts/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa_w720.webp"
  );
});

test("pickVariantWidth chooses nearest ceiling size", () => {
  assert.equal(pickVariantWidth(200), 360);
  assert.equal(pickVariantWidth(400), 720);
  assert.equal(pickVariantWidth(800), 1080);
  assert.equal(pickVariantWidth(2000), 1080);
});
