import { Router } from "express";
import { z } from "zod";
import {
  DifficultyZ,
  isFoodRecommendable,
  SlugZ,
  type PoiKind,
} from "@cts/shared";
import { asyncHandler } from "../asyncHandler.js";
import { asRows, type Db } from "../db.js";
import { AppError } from "../errors.js";
import { escapeLike, jsonResponse, localized } from "../json.js";

const ListQueryZ = z.object({
  region: SlugZ.optional(),
  city: SlugZ.optional(),
  difficulty: DifficultyZ.optional(),
  q: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

type RegionRow = {
  slug: string;
  name_zh: string;
  name_en: string;
  country_code: string;
  default_map_provider: string;
};

type CityRow = {
  slug: string;
  name_zh: string;
  name_en: string;
  region_slug: string;
};

type RouteListRow = {
  slug: string;
  title: unknown;
  summary: unknown;
  difficulty: string;
  distance_km: string | number;
  city_slug: string;
  region_slug: string;
};

type RouteDetailRow = RouteListRow & {
  id: number;
  country_code: string;
  default_map_provider: string;
  elevation_gain_m: number | null;
  elevation_loss_m: number | null;
  elevation_min_m: number | null;
  elevation_max_m: number | null;
  track_geojson: unknown;
  bounds: unknown;
  status: string;
};

type WaypointRow = {
  seq: number;
  name: unknown;
  lat: string | number;
  lng: string | number;
  elevation_m: number | null;
  kind: string;
};

type PoiRow = {
  name: unknown;
  kind: string;
  lat: string | number;
  lng: string | number;
  notes: string | null;
  score: string | number | null;
  score_source: string | null;
  score_date: string | Date | null;
  avg_yuan: string | number | null;
};

function num(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined) return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

function formatDateOnly(v: string | Date | null): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) {
    return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  }
  return String(v);
}

function parseBounds(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  return value ?? null;
}

export function catalogRouter(db: Db): Router {
  const router = Router();

  router.get(
    "/regions",
    asyncHandler(async (_req, res) => {
      const [rows] = await db.execute(
        `SELECT slug, name_zh, name_en, country_code, default_map_provider
         FROM regions WHERE is_published = 1 ORDER BY slug ASC`,
      );
      jsonResponse(res, {
        data: asRows<RegionRow>(rows).map((r) => ({
          slug: r.slug,
          name: { zh: r.name_zh, en: r.name_en },
          countryCode: r.country_code,
          defaultMapProvider: r.default_map_provider,
        })),
      });
    }),
  );

  router.get(
    "/regions/:regionSlug/cities",
    asyncHandler(async (req, res) => {
      const regionSlug = SlugZ.parse(req.params["regionSlug"]);
      const [regions] = await db.execute(
        `SELECT id FROM regions WHERE slug = ? AND is_published = 1 LIMIT 1`,
        [regionSlug],
      );
      if (asRows(regions).length === 0) {
        throw new AppError("NOT_FOUND", "Region not found");
      }
      const [rows] = await db.execute(
        `SELECT c.slug, c.name_zh, c.name_en, r.slug AS region_slug
         FROM cities c
         INNER JOIN regions r ON r.id = c.region_id
         WHERE r.slug = ? AND r.is_published = 1 AND c.is_published = 1
         ORDER BY c.slug ASC`,
        [regionSlug],
      );
      jsonResponse(res, {
        data: asRows<CityRow>(rows).map((c) => ({
          slug: c.slug,
          regionSlug: c.region_slug,
          name: { zh: c.name_zh, en: c.name_en },
        })),
      });
    }),
  );

  router.get(
    "/routes",
    asyncHandler(async (req, res) => {
      const q = ListQueryZ.parse(req.query);
      const where = [
        "rt.status = ?",
        "c.is_published = 1",
        "reg.is_published = 1",
      ];
      const params: Array<string | number> = ["published"];
      if (q.region) {
        where.push("reg.slug = ?");
        params.push(q.region);
      }
      if (q.city) {
        where.push("c.slug = ?");
        params.push(q.city);
      }
      if (q.difficulty) {
        where.push("rt.difficulty = ?");
        params.push(q.difficulty);
      }
      if (q.q) {
        const like = `%${escapeLike(q.q)}%`;
        where.push(
          `(JSON_UNQUOTE(JSON_EXTRACT(rt.title, '$.zh')) LIKE ? ESCAPE '\\\\'
            OR JSON_UNQUOTE(JSON_EXTRACT(rt.title, '$.en')) LIKE ? ESCAPE '\\\\'
            OR JSON_UNQUOTE(JSON_EXTRACT(rt.summary, '$.zh')) LIKE ? ESCAPE '\\\\'
            OR JSON_UNQUOTE(JSON_EXTRACT(rt.summary, '$.en')) LIKE ? ESCAPE '\\\\')`,
        );
        params.push(like, like, like, like);
      }
      const whereSql = where.join(" AND ");
      const [countRows] = await db.execute(
        `SELECT COUNT(*) AS total
         FROM routes rt
         INNER JOIN cities c ON c.id = rt.city_id
         INNER JOIN regions reg ON reg.id = c.region_id
         WHERE ${whereSql}`,
        params,
      );
      const total = Number(asRows<{ total: number }>(countRows)[0]?.total ?? 0);
      const offset = (q.page - 1) * q.pageSize;
      const [rows] = await db.execute(
        `SELECT rt.slug, rt.title, rt.summary, rt.difficulty, rt.distance_km,
                c.slug AS city_slug, reg.slug AS region_slug
         FROM routes rt
         INNER JOIN cities c ON c.id = rt.city_id
         INNER JOIN regions reg ON reg.id = c.region_id
         WHERE ${whereSql}
         ORDER BY rt.slug ASC
         LIMIT ? OFFSET ?`,
        [...params, String(q.pageSize), String(offset)],
      );
      jsonResponse(res, {
        data: asRows<RouteListRow>(rows).map((r) => ({
          slug: r.slug,
          title: localized(r.title),
          summary: localized(r.summary),
          difficulty: r.difficulty,
          distanceKm: num(r.distance_km),
          citySlug: r.city_slug,
          regionSlug: r.region_slug,
        })),
        meta: { page: q.page, pageSize: q.pageSize, total },
      });
    }),
  );

  router.get(
    "/routes/:slug/geojson",
    asyncHandler(async (req, res) => {
      const slug = SlugZ.parse(req.params["slug"]);
      const detail = await loadPublishedRoute(db, slug);
      const track = parseTrack(detail.track_geojson);
      if (!track) throw new AppError("NOT_FOUND", "Track not found");
      const [wps] = await db.execute(
        `SELECT seq, name, lat, lng, elevation_m, kind
         FROM waypoints WHERE route_id = ?
         ORDER BY seq ASC`,
        [detail.id],
      );
      const features: unknown[] = [
        {
          type: "Feature",
          properties: { kind: "track", slug },
          geometry: track,
        },
      ];
      for (const w of asRows<WaypointRow>(wps)) {
        features.push({
          type: "Feature",
          properties: { kind: "waypoint", seq: w.seq, name: localized(w.name) },
          geometry: {
            type: "Point",
            coordinates: [num(w.lng), num(w.lat)],
          },
        });
      }
      jsonResponse(res, { type: "FeatureCollection", features });
    }),
  );

  router.get(
    "/routes/:slug",
    asyncHandler(async (req, res) => {
      const slug = SlugZ.parse(req.params["slug"]);
      const r = await loadPublishedRoute(db, slug);
      const routeId = r.id;
      const [wps] = await db.execute(
        `SELECT seq, name, lat, lng, elevation_m, kind FROM waypoints WHERE route_id = ? ORDER BY seq ASC`,
        [routeId],
      );
      const [pois] = await db.execute(
        `SELECT name, kind, lat, lng, notes, score, score_source, score_date, avg_yuan
         FROM pois WHERE route_id = ?`,
        [routeId],
      );
      const bounds = parseBounds(r.bounds);
      jsonResponse(res, {
        data: {
          slug: r.slug,
          title: localized(r.title),
          summary: localized(r.summary),
          difficulty: r.difficulty,
          distanceKm: num(r.distance_km),
          citySlug: r.city_slug,
          regionSlug: r.region_slug,
          countryCode: r.country_code,
          elevation: {
            gainM: r.elevation_gain_m,
            lossM: r.elevation_loss_m,
            minM: r.elevation_min_m,
            maxM: r.elevation_max_m,
          },
          trackGeojson: parseTrack(r.track_geojson),
          bounds,
          map: {
            defaultProviderHint: r.default_map_provider,
            bounds,
          },
          waypoints: asRows<WaypointRow>(wps).map((w) => ({
            seq: w.seq,
            name: localized(w.name),
            lat: num(w.lat),
            lng: num(w.lng),
            elevationM: w.elevation_m,
            kind: w.kind,
          })),
          pois: asRows<PoiRow>(pois).map((p) => {
            const score = num(p.score);
            return {
              name: localized(p.name),
              kind: p.kind as PoiKind,
              lat: num(p.lat),
              lng: num(p.lng),
              notes: p.notes,
              score,
              scoreSource: p.score_source,
              scoreDate: formatDateOnly(p.score_date),
              avgYuan: num(p.avg_yuan),
              recommend:
                p.kind === "food" ? isFoodRecommendable(score) : undefined,
            };
          }),
        },
      });
    }),
  );

  return router;
}

async function loadPublishedRoute(db: Db, slug: string): Promise<RouteDetailRow> {
  const [rows] = await db.execute(
    `SELECT rt.id, rt.slug, rt.title, rt.summary, rt.difficulty, rt.distance_km,
            rt.elevation_gain_m, rt.elevation_loss_m, rt.elevation_min_m, rt.elevation_max_m,
            rt.track_geojson, rt.bounds, rt.status,
            c.slug AS city_slug, reg.slug AS region_slug,
            reg.country_code, reg.default_map_provider
     FROM routes rt
     INNER JOIN cities c ON c.id = rt.city_id
     INNER JOIN regions reg ON reg.id = c.region_id
     WHERE rt.slug = ?
       AND rt.status = 'published'
       AND c.is_published = 1
       AND reg.is_published = 1
     LIMIT 1`,
    [slug],
  );
  const row = asRows<RouteDetailRow>(rows)[0];
  if (!row) throw new AppError("NOT_FOUND", "Route not found");
  return row;
}

function parseTrack(value: unknown): { type: "LineString"; coordinates: unknown } | null {
  let v: unknown = value;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v) as unknown;
    } catch {
      return null;
    }
  }
  if (
    v &&
    typeof v === "object" &&
    (v as { type?: string }).type === "LineString" &&
    Array.isArray((v as { coordinates?: unknown }).coordinates)
  ) {
    return v as { type: "LineString"; coordinates: unknown };
  }
  return null;
}
