import assert from "node:assert/strict";
import test from "node:test";
import {
  PROFILE_REMIND_LATER_MAX,
  canDismissProfilePrompt,
  isProfileIdentityComplete,
  isProfilePage,
  readProfileRemindLaterCount,
} from "./profilePrompt.js";

test("a profile is complete only when identity and full location are saved", () => {
  assert.equal(isProfileIdentityComplete(null), false);
  assert.equal(isProfileIdentityComplete({ gender: "Female", ageRange: "25–34 years" }), false);
  assert.equal(
    isProfileIdentityComplete({
      gender: "Female",
      ageRange: "25–34 years",
      zipCode: "110001",
    }),
    false
  );
  assert.equal(
    isProfileIdentityComplete({
      gender: "Female",
      ageRange: "25–34 years",
      zipCode: "110001",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
    }),
    true
  );
  assert.equal(
    isProfileIdentityComplete({
      gender: "  ",
      ageRange: "25–34 years",
      zipCode: "110001",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
    }),
    false
  );
});

test("the prompt stays off the profile page", () => {
  assert.equal(isProfilePage("/profile"), true);
  assert.equal(isProfilePage("/feed"), false);
  assert.equal(isProfilePage("/users/ada"), false);
});

test("remind me later follows the account count from the backend", () => {
  assert.equal(canDismissProfilePrompt({ profileRemindLaterCount: 0 }), true);
  assert.equal(canDismissProfilePrompt({ profileRemindLaterCount: 2 }), true);
  assert.equal(canDismissProfilePrompt({ profileRemindLaterCount: 3 }), false);
  assert.equal(
    canDismissProfilePrompt({
      profileRemindLaterCount: 0,
      canRemindProfileLater: false,
    }),
    false
  );
  assert.equal(readProfileRemindLaterCount({ profileRemindLaterCount: 99 }), PROFILE_REMIND_LATER_MAX);
});
