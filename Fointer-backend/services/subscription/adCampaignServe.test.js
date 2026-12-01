import assert from "node:assert/strict";
import test from "node:test";
import {
  campaignMatchesViewer,
  matchesTargetList,
  pickCreativeForPlacement,
  weightedPick,
} from "./adCampaignServe.js";

test("empty targeting list matches everyone", () => {
  assert.equal(matchesTargetList([], "Lagos"), true);
  assert.equal(matchesTargetList(["Lagos", "Abuja"], "lagos"), true);
  assert.equal(matchesTargetList(["Lagos"], "Abuja"), false);
  assert.equal(matchesTargetList(["Lagos"], ""), false);
});

test("campaign match uses AND across dimensions", () => {
  const campaign = {
    targeting: {
      countries: ["Nigeria"],
      cities: ["Lagos"],
      ageRanges: ["18–24 years"],
      genders: [],
      states: [],
      zipCodes: [],
    },
  };
  assert.equal(
    campaignMatchesViewer(campaign, {
      country: "Nigeria",
      city: "Lagos",
      ageRange: "18–24 years",
    }),
    true
  );
  assert.equal(
    campaignMatchesViewer(campaign, {
      country: "Nigeria",
      city: "Abuja",
      ageRange: "18–24 years",
    }),
    false
  );
  assert.equal(
    campaignMatchesViewer(campaign, {
      country: "Nigeria",
      city: "Lagos",
      ageRange: "35–44 years",
    }),
    false
  );
});

test("pickCreativeForPlacement prefers higher priority and returns null when unmatched", () => {
  const campaigns = [
    {
      _id: "low",
      priority: 1,
      weight: 1,
      placements: ["home_feed"],
      targeting: { countries: ["Nigeria"], cities: [], states: [], zipCodes: [], ageRanges: [], genders: [] },
      creatives: [{ mediaType: "image", mediaUrl: "https://cdn.example.com/low.jpg", weight: 1 }],
    },
    {
      _id: "high",
      priority: 10,
      weight: 1,
      placements: ["home_feed"],
      targeting: { countries: ["Nigeria"], cities: [], states: [], zipCodes: [], ageRanges: ["18–24 years"], genders: [] },
      creatives: [{ mediaType: "image", mediaUrl: "https://cdn.example.com/high.jpg", weight: 1 }],
    },
  ];

  const youth = pickCreativeForPlacement({
    placement: "home_feed",
    campaigns,
    viewer: { country: "Nigeria", ageRange: "18–24 years" },
  });
  assert.equal(youth.mediaUrl, "https://cdn.example.com/high.jpg");
  assert.equal(youth.campaignId, "high");

  const otherAge = pickCreativeForPlacement({
    placement: "home_feed",
    campaigns,
    viewer: { country: "Nigeria", ageRange: "45–54 years" },
  });
  assert.equal(otherAge.mediaUrl, "https://cdn.example.com/low.jpg");

  const noMatch = pickCreativeForPlacement({
    placement: "home_feed",
    campaigns: [campaigns[1]],
    viewer: { country: "Ghana", ageRange: "18–24 years" },
  });
  assert.equal(noMatch, null);
});

test("weightedPick returns one of the items", () => {
  const picked = weightedPick([
    { id: "a", weight: 1 },
    { id: "b", weight: 1 },
  ]);
  assert.ok(picked?.id === "a" || picked?.id === "b");
});
