import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  displayLineString,
  displayPoint,
  gcj02ToWgs84,
  outOfChina,
  wgs84ToGcj02,
} from "./geo.js";

/** Published coordtransform vectors (lng/lat Beijing). */
const BEIJING_WGS = { lng: 116.404, lat: 39.915 };
const BEIJING_GCJ = { lng: 116.41024449916938, lat: 39.916404281388 };

describe("outOfChina", () => {
  it("treats Beijing as inside the offset bbox", () => {
    assert.equal(outOfChina({ lat: 39.915, lng: 116.404 }), false);
  });

  it("treats London as outside", () => {
    assert.equal(outOfChina({ lat: 51.5074, lng: -0.1278 }), true);
  });
});

describe("wgs84ToGcj02", () => {
  it("matches the coordtransform Beijing vector", () => {
    const got = wgs84ToGcj02({ lat: BEIJING_WGS.lat, lng: BEIJING_WGS.lng });
    assert.ok(Math.abs(got.lng - BEIJING_GCJ.lng) < 1e-9);
    assert.ok(Math.abs(got.lat - BEIJING_GCJ.lat) < 1e-9);
  });

  it("is identity outside China", () => {
    const p = { lat: 51.5074, lng: -0.1278 };
    assert.deepEqual(wgs84ToGcj02(p), p);
  });
});

describe("gcj02ToWgs84", () => {
  it("round-trips Beijing WGS-84 within 1e-6 degrees", () => {
    const gcj = wgs84ToGcj02(BEIJING_WGS);
    const back = gcj02ToWgs84(gcj);
    assert.ok(Math.abs(back.lat - BEIJING_WGS.lat) < 1e-6);
    assert.ok(Math.abs(back.lng - BEIJING_WGS.lng) < 1e-6);
  });
});

describe("displayPoint / displayLineString", () => {
  it("leaves Google and OSM in WGS-84", () => {
    const p = { lat: 22.52, lng: 113.97 };
    assert.deepEqual(displayPoint(p, "google"), p);
    assert.deepEqual(displayPoint(p, "osm"), p);
  });

  it("converts Gaode / Tianditu to GCJ-02", () => {
    const p = { lat: 22.52, lng: 113.97 };
    const gaode = displayPoint(p, "gaode");
    const tianditu = displayPoint(p, "tianditu");
    assert.notEqual(gaode.lat, p.lat);
    assert.notEqual(gaode.lng, p.lng);
    assert.deepEqual(gaode, tianditu);
  });

  it("maps LineString [lng, lat] pairs for Gaode", () => {
    const line: [number, number][] = [
      [113.97, 22.52],
      [113.98, 22.53],
    ];
    const out = displayLineString(line, "gaode");
    assert.equal(out.length, 2);
    assert.notEqual(out[0]?.[0], line[0]?.[0]);
    const osm = displayLineString(line, "osm");
    assert.deepEqual(osm, line);
  });
});
