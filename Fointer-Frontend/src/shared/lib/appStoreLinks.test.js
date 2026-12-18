import assert from "node:assert/strict";
import test from "node:test";
import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  isAndroidMobile,
  isAppleMobile,
  storeUrlForDevice,
} from "./appStoreLinks.js";

test("iPhone and iPad open the App Store", () => {
  assert.equal(
    isAppleMobile({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" }),
    true
  );
  assert.equal(
    storeUrlForDevice(
      { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" },
      "ABCD2345"
    ),
    APP_STORE_URL
  );
  assert.equal(
    storeUrlForDevice(
      { userAgent: "Mozilla/5.0", platform: "MacIntel", maxTouchPoints: 5 },
      "ABCD2345"
    ),
    APP_STORE_URL
  );
});

test("Android opens Play Store with the invite code in the install referrer", () => {
  const device = {
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
  };
  assert.equal(isAndroidMobile(device), true);
  assert.equal(
    storeUrlForDevice(device, "ABCD2345"),
    `${PLAY_STORE_URL}&referrer=${encodeURIComponent("ref=ABCD2345")}`
  );
});

test("desktop stays on the website", () => {
  assert.equal(
    storeUrlForDevice(
      {
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        platform: "Win32",
        maxTouchPoints: 0,
      },
      "ABCD2345"
    ),
    ""
  );
});
