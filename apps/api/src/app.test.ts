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
    const app = createApp(mockDb());
    const guid = "11111111-2222-4333-8444-555555555555";
    const res = await request(app)
      .get("/api/v1/healthz")
      .set("X-Request-Guid", guid);
    assert.equal(res.status, 200);
    assert.equal(res.headers["x-request-guid"], guid);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.match(String(res.headers["content-type"]), /application\/json/);
    assert.equal(res.body.ok, true);
  });

  it("returns standard NOT_FOUND envelope", async () => {
    const app = createApp(mockDb());
    const res = await request(app).get("/api/v1/no-such");
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, "NOT_FOUND");
    assert.ok(res.body.error.requestGuid);
    assert.equal(res.headers["x-request-guid"], res.body.error.requestGuid);
    assert.equal(res.body.error.stack, undefined);
  });

  it("rejects invalid slugs as VALIDATION_ERROR", async () => {
    const app = createApp(mockDb());
    const res = await request(app).get("/api/v1/regions/Not A Slug/cities");
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
  });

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

  it("sets rate-limit headers and returns 429", async () => {
    const app = createApp(mockDb(), { rateLimit: 2 });
    await request(app).get("/api/v1/regions");
    await request(app).get("/api/v1/regions");
    const res = await request(app).get("/api/v1/regions");
    assert.equal(res.status, 429);
    assert.equal(res.body.error.code, "RATE_LIMITED");
    assert.ok(res.headers["x-ratelimit-limit"]);
    assert.ok(res.headers["retry-after"]);
  });
});
