import assert from "node:assert/strict";
import test from "node:test";
import {
  sanitizeUsername,
  usernameFormatError,
} from "./username.js";

test("username sanitize forces lowercase and strips spaces", () => {
  assert.equal(sanitizeUsername(" @Ashhad Ali! "), "ashhadali");
  assert.equal(sanitizeUsername("Ada.Lovelace"), "ada.lovelace");
  assert.equal(sanitizeUsername("mimi clara"), "mimiclara");
});

test("username format rejects spaces capitals and short values", () => {
  assert.match(usernameFormatError("ab"), /at least 3/);
  assert.match(usernameFormatError("Ashhad ali"), /spaces/);
  assert.match(usernameFormatError("Ashhad"), /lowercase/);
  assert.equal(usernameFormatError("ada_lovelace"), "");
});