import assert from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { createApp } from "./app.js";
import type { Db } from "./db.js";

function mockDb(
  handler?: (sql: string, params?: unknown[]) => unknown[] | Promise<unknown[]>,
): Db {
  const run = async (sql: string, params?: unknown[]) => {
    const rows = handler ? await handler(sql, params) : [];
    return [rows, []] as [unknown, unknown];
  };
  return { execute: run, query: run };
}

describe("API security envelope", () => {
  it("echoes X-Request-Guid and JSON healthz without DB", async () => {
    let dbCalls = 0;
    const app = createApp(
      mockDb(() => {
        dbCalls += 1;
        return [];
      }),
    );
    const guid = "11111111-2222-4333-8444-555555555555";
    const res = await request(app)
      .get("/api/v1/healthz")
      .set("X-Request-Guid", guid);
    assert.equal(res.status, 200);
    assert.equal(dbCalls, 0);
    assert.equal(res.headers["x-request-guid"], guid);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.equal(res.headers["x-frame-options"], "DENY");
    assert.match(String(res.headers["content-type"]), /application\/json/);
    assert.equal(res.body.ok, true);
  });

  it("returns standard NOT_FOUND envelope and logs to api_error_logs", async () => {
    const inserts: Array<{ sql: string; params?: unknown[] }> = [];
    const app = createApp(
      mockDb((sql, params) => {
        if (sql.includes("INSERT INTO api_error_logs")) {
          inserts.push({ sql, params });
        }
        return [];
      }),
    );
    const res = await request(app).get("/api/v1/no-such");
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, "NOT_FOUND");
    assert.ok(res.body.error.requestGuid);
    assert.equal(res.headers["x-request-guid"], res.body.error.requestGuid);
    assert.equal(res.body.error.stack, undefined);
    assert.equal(inserts.length, 1);
    assert.equal(inserts[0]?.params?.[0], res.body.error.requestGuid);
    assert.equal(inserts[0]?.params?.[3], 404);
    assert.equal(inserts[0]?.params?.[4], "NOT_FOUND");
  });

  it("rejects invalid slugs as VALIDATION_ERROR", async () => {
    const app = createApp(mockDb());
    const res = await request(app).get("/api/v1/regions/Not A Slug/cities");
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
  });

  it("maps malformed JSON body to 400 VALIDATION_ERROR", async () => {
    const app = createApp(mockDb());
    const res = await request(app)
      .post("/api/v1/routes")
      .set("Content-Type", "application/json")
      .send("{bad-json");
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
    assert.equal(res.body.error.message, "Malformed JSON body");
  });

  it("sets rate-limit headers, returns 429, and does not persist 429 to api_error_logs", async () => {
    let errorLogInserts = 0;
    const app = createApp(
      mockDb((sql) => {
        if (sql.includes("INSERT INTO api_error_logs")) errorLogInserts += 1;
        return [];
      }),
      { rateLimit: 2 },
    );
    await request(app).get("/api/v1/regions");
    await request(app).get("/api/v1/regions");
    const res = await request(app).get("/api/v1/regions");
    assert.equal(res.status, 429);
    assert.equal(res.body.error.code, "RATE_LIMITED");
    assert.equal(res.headers["x-ratelimit-limit"], "2");
    assert.equal(res.headers["x-ratelimit-remaining"], "0");
    assert.ok(res.headers["retry-after"]);
    assert.equal(errorLogInserts, 0);
  });

  it("does not skip rate limiting on slugs ending with /healthz", async () => {
    const app = createApp(mockDb(), { rateLimit: 1 });
    await request(app).get("/api/v1/routes/healthz");
    const res = await request(app).get("/api/v1/routes/healthz");
    assert.equal(res.status, 429);
    assert.equal(res.body.error.code, "RATE_LIMITED");
  });

  it("applies dedicated rate limit on readyz and maps DB failure to 503", async () => {
    const okApp = createApp(
      mockDb((sql) => (sql.includes("SELECT 1") ? [{ ok: 1 }] : [])),
      { rateLimit: 120, readyzRateLimit: 1 },
    );
    const first = await request(okApp).get("/api/v1/readyz");
    assert.equal(first.status, 200);
    assert.equal(first.body.db, "ok");
    assert.equal(first.headers["x-ratelimit-limit"], "1");

    const second = await request(okApp).get("/api/v1/readyz");
    assert.equal(second.status, 429);
    assert.equal(second.body.error.code, "RATE_LIMITED");

    const downApp = createApp(
      mockDb(() => {
        const err = new Error("connect ECONNREFUSED") as Error & { code: string };
        err.code = "ECONNREFUSED";
        throw err;
      }),
    );
    const down = await request(downApp).get("/api/v1/readyz");
    assert.equal(down.status, 503);
    assert.equal(down.body.error.code, "DB_UNAVAILABLE");
  });
});

describe("Catalog read endpoints", () => {
  it("lists regions from parameterized query", async () => {
    const app = createApp(
      mockDb((sql) => {
        if (sql.includes("FROM regions")) {
          return [
            {
              slug: "guangdong",
              name_zh: "广东",
              name_en: "Guangdong",
              country_code: "CN",
              default_map_provider: "gaode",
            },
          ];
        }
        return [];
      }),
    );
    const res = await request(app).get("/api/v1/regions");
    assert.equal(res.status, 200);
    assert.equal(res.body.data[0].slug, "guangdong");
    assert.equal(res.body.data[0].name.en, "Guangdong");
  });

  it("lists published cities for a region and 404s unknown region", async () => {
    const app = createApp(
      mockDb((sql, params) => {
        if (sql.includes("SELECT id FROM regions")) {
          return params?.[0] === "guangdong" ? [{ id: 1 }] : [];
        }
        if (sql.includes("FROM cities c")) {
          return [
            {
              slug: "shenzhen",
              name_zh: "深圳",
              name_en: "Shenzhen",
              region_slug: "guangdong",
            },
          ];
        }
        return [];
      }),
    );
    const ok = await request(app).get("/api/v1/regions/guangdong/cities");
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body.data, [
      {
        slug: "shenzhen",
        regionSlug: "guangdong",
        name: { zh: "深圳", en: "Shenzhen" },
      },
    ]);

    const missing = await request(app).get("/api/v1/regions/unknown/cities");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, "NOT_FOUND");
  });

  it("filters and paginates published routes with stringified LIMIT/OFFSET", async () => {
    let listSql = "";
    let listParams: unknown[] = [];
    const app = createApp(
      mockDb((sql, params) => {
        if (sql.includes("SELECT COUNT(*) AS total")) {
          return [{ total: 1 }];
        }
        if (sql.includes("LIMIT ? OFFSET ?")) {
          listSql = sql;
          listParams = params ?? [];
          return [
            {
              slug: "sz-bay-trail",
              title: { zh: "深圳湾海岸骑行道", en: "Shenzhen Bay Coastal Trail" },
              summary: { zh: "平坦海滨", en: "Flat waterfront" },
              difficulty: "easy",
              distance_km: "12.40",
              city_slug: "shenzhen",
              region_slug: "guangdong",
            },
          ];
        }
        return [];
      }),
    );
    const res = await request(app).get(
      "/api/v1/routes?region=guangdong&city=shenzhen&difficulty=easy&q=50%25&page=2&pageSize=10",
    );
    assert.equal(res.status, 200);
    assert.match(listSql, /c\.is_published = 1/);
    assert.match(listSql, /reg\.is_published = 1/);
    assert.deepEqual(listParams.slice(-2), ["10", "10"]);
    assert.ok(listParams.includes("%50\\%%"));
    assert.equal(res.body.data[0].distanceKm, 12.4);
    assert.deepEqual(res.body.meta, { page: 2, pageSize: 10, total: 1 });
  });

  it("returns route detail with map hint, parsed bounds, and 4.1 food rule", async () => {
    const app = createApp(
      mockDb((sql) => {
        if (sql.includes("FROM routes rt")) {
          return [
            {
              id: 7,
              slug: "sz-bay-trail",
              title: JSON.stringify({ zh: "深圳湾", en: "SZ Bay" }),
              summary: JSON.stringify({ zh: "海滨", en: "Coastal" }),
              difficulty: "easy",
              distance_km: "12.40",
              city_slug: "shenzhen",
              region_slug: "guangdong",
              country_code: "CN",
              default_map_provider: "gaode",
              elevation_gain_m: 80,
              elevation_loss_m: 80,
              elevation_min_m: 2,
              elevation_max_m: 25,
              track_geojson: JSON.stringify({
                type: "LineString",
                coordinates: [
                  [113.97, 22.52],
                  [113.99, 22.53],
                ],
              }),
              bounds: JSON.stringify([
                [22.5, 113.95],
                [22.54, 114.0],
              ]),
              status: "published",
            },
          ];
        }
        if (sql.includes("FROM waypoints")) {
          return [
            {
              seq: 1,
              name: { zh: "起点", en: "Start" },
              lat: "22.5200000",
              lng: "113.9700000",
              elevation_m: 5,
              kind: "start",
            },
          ];
        }
        if (sql.includes("FROM pois")) {
          return [
            {
              name: { zh: "好味茶楼", en: "Good Dim Sum" },
              kind: "food",
              lat: "22.5210000",
              lng: "113.9710000",
              notes: "Lunch",
              score: "4.3",
              score_source: "dianping",
              score_date: new Date("2026-12-20T00:00:00.000Z"),
              avg_yuan: "85.00",
            },
            {
              name: { zh: "普通快餐", en: "Skip Fast Food" },
              kind: "food",
              lat: "22.5220000",
              lng: "113.9720000",
              notes: null,
              score: "3.9",
              score_source: "dianping",
              score_date: "2026-12-20",
              avg_yuan: "40.00",
            },
          ];
        }
        return [];
      }),
    );

    const res = await request(app).get("/api/v1/routes/sz-bay-trail");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.countryCode, "CN");
    assert.equal(res.body.data.map.defaultProviderHint, "gaode");
    assert.deepEqual(res.body.data.map.bounds, [
      [22.5, 113.95],
      [22.54, 114.0],
    ]);
    assert.equal(res.body.data.pois[0].recommend, true);
    assert.equal(res.body.data.pois[0].scoreDate, "2026-12-20");
    assert.equal(res.body.data.pois[1].recommend, false);
  });

  it("returns GeoJSON FeatureCollection using loaded route id", async () => {
    let wpParams: unknown[] = [];
    const app = createApp(
      mockDb((sql, params) => {
        if (sql.includes("FROM routes rt")) {
          return [
            {
              id: 42,
              slug: "sz-bay-trail",
              title: { zh: "深圳湾", en: "SZ Bay" },
              summary: { zh: "海滨", en: "Coastal" },
              difficulty: "easy",
              distance_km: 12.4,
              city_slug: "shenzhen",
              region_slug: "guangdong",
              country_code: "CN",
              default_map_provider: "gaode",
              elevation_gain_m: null,
              elevation_loss_m: null,
              elevation_min_m: null,
              elevation_max_m: null,
              track_geojson: {
                type: "LineString",
                coordinates: [
                  [113.97, 22.52],
                  [113.99, 22.53],
                ],
              },
              bounds: null,
              status: "published",
            },
          ];
        }
        if (sql.includes("FROM waypoints")) {
          wpParams = params ?? [];
          return [
            {
              seq: 1,
              name: { zh: "起点", en: "Start" },
              lat: 22.52,
              lng: 113.97,
              elevation_m: null,
              kind: "start",
            },
          ];
        }
        return [];
      }),
    );

    const res = await request(app).get("/api/v1/routes/sz-bay-trail/geojson");
    assert.equal(res.status, 200);
    assert.deepEqual(wpParams, [42]);
    assert.equal(res.body.type, "FeatureCollection");
    assert.equal(res.body.features.length, 2);
    assert.equal(res.body.features[0].geometry.type, "LineString");
    assert.equal(res.body.features[1].geometry.type, "Point");
  });
});
