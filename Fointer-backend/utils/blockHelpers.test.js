import assert from "node:assert/strict";
import test from "node:test";
import { excludeBlockedAuthors } from "./blockHelpers.js";

test("excludeBlockedAuthors adds top-level $nin", () => {
  const filter = { isArchived: { $ne: true } };
  excludeBlockedAuthors(filter, ["a", "b"]);
  assert.deepEqual(filter.author, { $nin: ["a", "b"] });
});

test("excludeBlockedAuthors appends to $and", () => {
  const filter = {
    $and: [{ isArchived: { $ne: true } }, { title: /x/i }],
  };
  excludeBlockedAuthors(filter, ["u1"]);
  assert.equal(filter.$and.length, 3);
  assert.deepEqual(filter.$and[2], { author: { $nin: ["u1"] } });
});

test("excludeBlockedAuthors wraps $or filters", () => {
  const filter = {
    $or: [{ community: "c1" }, { author: { $in: ["f1"] } }],
    isArchived: { $ne: true },
  };
  excludeBlockedAuthors(filter, ["blocked"]);
  assert.ok(Array.isArray(filter.$and));
  assert.deepEqual(filter.$and[1], { author: { $nin: ["blocked"] } });
});

test("excludeBlockedAuthors can skip", () => {
  const filter = { author: "me" };
  excludeBlockedAuthors(filter, ["x"], { skip: true });
  assert.equal(filter.author, "me");
  assert.equal(filter.$and, undefined);
});
