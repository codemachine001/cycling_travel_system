import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isFoodRecommendable } from "./food.js";
import { RouteContentZ, TrackGeojsonZ } from "./route.js";

const line = {
  type: "LineString" as const,
  coordinates: [
    [113.97, 22.52],
    [113.975, 22.522],
  ] as [number, number][],
};

describe("TrackGeojsonZ", () => {
  it("requires at least two positions", () => {
    const bad = TrackGeojsonZ.safeParse({
      type: "LineString",
      coordinates: [[113.97, 22.52]],
    });
    assert.equal(bad.success, false);
  });

  it("rejects MultiLineString", () => {
    const bad = TrackGeojsonZ.safeParse({
      type: "MultiLineString",
      coordinates: [line.coordinates],
    });
    assert.equal(bad.success, false);
  });
});

describe("RouteContentZ", () => {
  const base = {
    slug: "sz-bay-trail",
    title: { zh: "深圳湾海岸骑行道", en: "Shenzhen Bay Coastal Trail" },
    regionSlug: "guangdong",
    citySlug: "shenzhen",
    distanceKm: 12.4,
    difficulty: "easy",
    summary: {
      zh: "平坦海滨骑行。",
      en: "Flat waterfront ride.",
    },
    trackGeojson: line,
    waypoints: [
      {
        seq: 0,
        name: { zh: "起点", en: "Start" },
        lat: 22.52,
        lng: 113.97,
        kind: "start",
      },
      {
        seq: 1,
        name: { zh: "终点", en: "End" },
        lat: 22.53,
        lng: 113.99,
        kind: "end",
      },
    ],
  };

  it("parses a valid curated route", () => {
    const parsed = RouteContentZ.parse(base);
    assert.equal(parsed.status, "draft");
    assert.equal(parsed.waypoints[0]?.kind, "start");
  });

  it("rejects invalid slugs", () => {
    const bad = RouteContentZ.safeParse({ ...base, slug: "SZ Bay" });
    assert.equal(bad.success, false);
  });
});

describe("isFoodRecommendable", () => {
  it("rejects scores below 4.1 and missing scores", () => {
    assert.equal(isFoodRecommendable(4.0), false);
    assert.equal(isFoodRecommendable(4.09), false);
    assert.equal(isFoodRecommendable(null), false);
    assert.equal(isFoodRecommendable(undefined), false);
  });

  it("accepts 4.1 and above", () => {
    assert.equal(isFoodRecommendable(4.1), true);
    assert.equal(isFoodRecommendable(4.5), true);
  });
});
