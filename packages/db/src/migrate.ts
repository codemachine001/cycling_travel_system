import { readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const MIGRATIONS_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../migrations",
);

function loadDotenvFile(filePath: string): void {
  let raw: string;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    return;
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function loadEnv(): void {
  const here = path.dirname(fileURLToPath(import.meta.url));
  loadDotenvFile(path.resolve(here, "../../../.env"));
  loadDotenvFile(path.resolve(process.cwd(), ".env"));
}

async function ensureMigrationsTable(conn: mysql.Connection): Promise<void> {
  await conn.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(255) NOT NULL,
      applied_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function appliedIds(conn: mysql.Connection): Promise<Set<string>> {
  const [rows] = await conn.query<mysql.RowDataPacket[]>(
    "SELECT id FROM schema_migrations ORDER BY id ASC",
  );
  return new Set(rows.map((r) => String(r["id"])));
}

async function listSqlFiles(): Promise<string[]> {
  const names = await readdir(MIGRATIONS_DIR);
  return names.filter((n) => /^\d+.*\.sql$/i.test(n)).sort();
}

async function main(): Promise<void> {
  loadEnv();
  const url = process.env["DATABASE_URL"];
  if (!url) {
    throw new Error(
      "DATABASE_URL is required (copy .env.example to .env at repo root)",
    );
  }

  const files = await listSqlFiles();
  const conn = await mysql.createConnection({
    uri: url,
    multipleStatements: true,
  });

  try {
    await ensureMigrationsTable(conn);
    const done = await appliedIds(conn);
    const pending = files.filter((f) => !done.has(f));

    if (pending.length === 0) {
      console.log(`[cts-db] ${files.length} migration(s) already applied`);
      return;
    }

    for (const file of pending) {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      console.log(`[cts-db] applying ${file}`);
      await conn.query(sql);
      await conn.query("INSERT INTO schema_migrations (id) VALUES (?)", [file]);
      console.log(`[cts-db] applied ${file}`);
    }
  } finally {
    await conn.end();
  }
}

main().catch((err: unknown) => {
  console.error("[cts-db] migrate failed:", err);
  process.exit(1);
});
