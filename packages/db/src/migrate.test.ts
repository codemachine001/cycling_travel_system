import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const migrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../migrations",
);

describe("migrations", () => {
  it("has ordered .sql files including 001_init.sql", () => {
    const files = readdirSync(migrationsDir)
      .filter((n) => /^\d+.*\.sql$/i.test(n))
      .sort();
    assert.ok(files.includes("001_init.sql"));
    assert.deepEqual(files, [...files].sort());
  });

  it("001_init.sql creates required tables and city uniqueness", () => {
    const sql = readFileSync(path.join(migrationsDir, "001_init.sql"), "utf8");
    for (const table of [
      "regions",
      "cities",
      "routes",
      "waypoints",
      "pois",
      "users",
      "user_identities",
      "email_challenges",
      "refresh_tokens",
    ]) {
      assert.match(sql, new RegExp(`CREATE TABLE ${table}\\b`));
    }
    assert.match(sql, /UNIQUE KEY uq_cities_region_slug \(region_id, slug\)/);
    assert.match(sql, /track_geojson JSON/);
    assert.match(sql, /UNIQUE KEY uq_refresh_tokens_hash \(token_hash\)/);
    assert.match(sql, /email_ciphertext VARBINARY/);
    assert.match(sql, /email_iv BINARY\(16\)/);
    assert.match(sql, /UNIQUE KEY uq_users_email_hash \(email_hash\)/);
    assert.match(sql, /password_hash VARCHAR\(255\) NULL/);
    assert.match(
      sql,
      /provider ENUM\('email', 'google', 'facebook', 'instagram', 'meta'\)/,
    );
  });
});
