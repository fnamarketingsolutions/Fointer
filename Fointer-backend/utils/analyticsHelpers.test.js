import test from "node:test";
import assert from "node:assert/strict";
import {
  listDayKeysInclusive,
  normalizePlatform,
  normalizeSessionId,
  sanitizeAnalyticsPath,
  sanitizeReferrer,
  utcDayKey,
} from "./analyticsHelpers.js";

test("sanitizeAnalyticsPath strips sensitive query keys", () => {
  assert.equal(
    sanitizeAnalyticsPath("/login?email=a@b.com&tab=1&token=secret"),
    "/login?tab=1"
  );
  assert.equal(sanitizeAnalyticsPath("communities/abc/"), "/communities/abc");
});

test("normalizePlatform accepts known platforms only", () => {
  assert.equal(normalizePlatform("Web"), "web");
  assert.equal(normalizePlatform("ios"), "ios");
  assert.equal(normalizePlatform("desktop"), null);
});

test("normalizeSessionId enforces length", () => {
  assert.equal(normalizeSessionId("short"), null);
  assert.equal(normalizeSessionId("abcdefgh"), "abcdefgh");
});

test("listDayKeysInclusive returns inclusive UTC days", () => {
  assert.deepEqual(listDayKeysInclusive("2026-01-01", "2026-01-03"), [
    "2026-01-01",
    "2026-01-02",
    "2026-01-03",
  ]);
});

test("utcDayKey and referrer helpers", () => {
  assert.match(utcDayKey(new Date("2026-05-01T12:00:00.000Z")), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(
    sanitizeReferrer("https://example.com/path?q=1"),
    "https://example.com/path"
  );
});
