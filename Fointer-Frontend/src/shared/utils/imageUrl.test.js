import assert from "node:assert/strict";
import test from "node:test";
import { buildDisplayImageUrl } from "./imageUrl.js";

const ASSET = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const S3 = `https://fointer-media.s3.eu-west-1.amazonaws.com/fointer/posts/${ASSET}.jpg`;
const CDN = "https://media.fointer.com";

test("leaves non-media URLs alone", () => {
  assert.equal(
    buildDisplayImageUrl("https://example.com/pic.jpg", 800, {}),
    "https://example.com/pic.jpg"
  );
});

test("rewrites Cloudinary uploads", () => {
  const input =
    "https://res.cloudinary.com/demo/image/upload/v1/sample.jpg";
  assert.equal(
    buildDisplayImageUrl(input, 640, {}),
    "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640,c_limit/v1/sample.jpg"
  );
});

test("cloudflare path rewrite when media is on CDN host", () => {
  const input = `${CDN}/fointer/posts/abc123.jpg`;
  const out = buildDisplayImageUrl(input, 800, {
    VITE_MEDIA_ORIGIN: CDN,
    VITE_IMAGE_CDN_BASE: CDN,
    VITE_IMAGE_RESIZE_PROVIDER: "cloudflare",
  });
  assert.equal(
    out,
    `${CDN}/cdn-cgi/image/width=800,quality=75,format=auto,fit=scale-down/fointer/posts/abc123.jpg`
  );
});

test("cloudflare absolute rewrite for S3 origin", () => {
  const out = buildDisplayImageUrl(S3, 960, {
    VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
    VITE_IMAGE_CDN_BASE: CDN,
    VITE_IMAGE_RESIZE_PROVIDER: "cloudflare",
    VITE_IMAGE_QUALITY: "70",
  });
  assert.equal(
    out,
    `${CDN}/cdn-cgi/image/width=960,quality=70,format=auto,fit=scale-down/${S3}`
  );
});

test("imgproxy rewrite", () => {
  const out = buildDisplayImageUrl(S3, 400, {
    VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
    VITE_IMAGE_CDN_BASE: "https://img.fointer.com",
    VITE_IMAGE_RESIZE_PROVIDER: "imgproxy",
  });
  assert.equal(
    out,
    `https://img.fointer.com/insecure/rs:fit:400:0/q:75/plain/${encodeURIComponent(S3)}`
  );
});

test("skips videos", () => {
  const video =
    "https://fointer-media.s3.eu-west-1.amazonaws.com/fointer/posts/clip.mp4";
  assert.equal(
    buildDisplayImageUrl(video, 800, {
      VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
      VITE_IMAGE_CDN_BASE: CDN,
      VITE_IMAGE_RESIZE_PROVIDER: "cloudflare",
    }),
    video
  );
});

test("returns original S3 url when no CDN resize is configured", () => {
  assert.equal(
    buildDisplayImageUrl(S3, 800, {
      VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
      VITE_IMAGE_RESIZE_PROVIDER: "none",
    }),
    S3
  );
  assert.equal(
    buildDisplayImageUrl(S3, 400, {
      VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
    }),
    S3
  );
});

test("uses stored webp variant when variants provider is enabled", () => {
  assert.equal(
    buildDisplayImageUrl(S3, 800, {
      VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
      VITE_IMAGE_RESIZE_PROVIDER: "variants",
    }),
    `https://fointer-media.s3.eu-west-1.amazonaws.com/fointer/posts/${ASSET}_w1080.webp`
  );
});

test("picks nearest variant width when variants provider is enabled", () => {
  assert.equal(
    buildDisplayImageUrl(S3, 400, {
      VITE_MEDIA_ORIGIN: "https://fointer-media.s3.eu-west-1.amazonaws.com",
      VITE_IMAGE_RESIZE_PROVIDER: "variants",
    }),
    `https://fointer-media.s3.eu-west-1.amazonaws.com/fointer/posts/${ASSET}_w720.webp`
  );
});
