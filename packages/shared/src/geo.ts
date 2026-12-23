import type { MapProvider } from "./route.js";

/** WGS-84 / GCJ-02 point. GeoJSON positions are [lng, lat]. */
export type LatLng = { lat: number; lng: number };

const PI = Math.PI;
const A = 6378245.0;
const EE = 0.00669342162296594323;

/** Geographic bbox used by the standard China offset algorithm. HK/TW/JP sit inside it. */
export function outOfChina(point: LatLng): boolean {
  return (
    point.lng < 72.004 ||
    point.lng > 137.8347 ||
    point.lat < 0.8293 ||
    point.lat > 55.8271
  );
}

function transformLat(lng: number, lat: number): number {
  let ret =
    -100.0 +
    2.0 * lng +
    3.0 * lat +
    0.2 * lat * lat +
    0.1 * lng * lat +
    0.2 * Math.sqrt(Math.abs(lng));
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(lat * PI) + 40.0 * Math.sin((lat / 3.0) * PI)) * 2.0) /
    3.0;
  ret +=
    ((160.0 * Math.sin((lat / 12.0) * PI) +
      320 * Math.sin((lat * PI) / 30.0)) *
      2.0) /
    3.0;
  return ret;
}

function transformLng(lng: number, lat: number): number {
  let ret =
    300.0 +
    lng +
    2.0 * lat +
    0.1 * lng * lng +
    0.1 * lng * lat +
    0.1 * Math.sqrt(Math.abs(lng));
  ret +=
    ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
      2.0) /
    3.0;
  ret +=
    ((20.0 * Math.sin(lng * PI) + 40.0 * Math.sin((lng / 3.0) * PI)) * 2.0) /
    3.0;
  ret +=
    ((150.0 * Math.sin((lng / 12.0) * PI) +
      300.0 * Math.sin((lng / 30.0) * PI)) *
      2.0) /
    3.0;
  return ret;
}

function delta(point: LatLng): LatLng {
  const dLat = transformLat(point.lng - 105.0, point.lat - 35.0);
  const dLng = transformLng(point.lng - 105.0, point.lat - 35.0);
  const radLat = (point.lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  return {
    lat: (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI),
    lng: (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI),
  };
}

/** Convert stored WGS-84 to GCJ-02 (Gaode / Tianditu). Identity outside China bbox. */
export function wgs84ToGcj02(point: LatLng): LatLng {
  if (outOfChina(point)) return { lat: point.lat, lng: point.lng };
  const d = delta(point);
  return { lat: point.lat + d.lat, lng: point.lng + d.lng };
}

/** Inverse of `wgs84ToGcj02` (two iterations). Identity outside China bbox. */
export function gcj02ToWgs84(point: LatLng): LatLng {
  if (outOfChina(point)) return { lat: point.lat, lng: point.lng };
  let wgs: LatLng = { lat: point.lat, lng: point.lng };
  for (let i = 0; i < 2; i++) {
    const next = wgs84ToGcj02(wgs);
    wgs = {
      lat: wgs.lat + (point.lat - next.lat),
      lng: wgs.lng + (point.lng - next.lng),
    };
  }
  return wgs;
}

export function needsGcj02Display(provider: MapProvider): boolean {
  return provider === "gaode" || provider === "tianditu";
}

/** WGS-84 → coordinates for the chosen basemap. Google/OSM stay WGS-84. */
export function displayPoint(point: LatLng, provider: MapProvider): LatLng {
  return needsGcj02Display(provider) ? wgs84ToGcj02(point) : { ...point };
}

/** GeoJSON LineString coordinates [lng, lat] WGS-84 → display CRS. */
export function displayLineString(
  coordinates: ReadonlyArray<readonly [number, number]>,
  provider: MapProvider,
): [number, number][] {
  return coordinates.map(([lng, lat]) => {
    const p = displayPoint({ lat, lng }, provider);
    return [p.lng, p.lat];
  });
}
