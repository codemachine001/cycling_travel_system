import { asDb, createPool } from "./db.js";
import { loadEnv } from "./env.js";
import { createApp } from "./app.js";

loadEnv();

const port = Number(process.env["PORT"] ?? 4000);
const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  console.error("[cts-api] DATABASE_URL is required");
  process.exit(1);
}

const pool = createPool(databaseUrl);
const app = createApp(asDb(pool));

const server = app.listen(port, () => {
  console.log(`[cts-api] listening on http://localhost:${port}`);
});

const shutdown = (): void => {
  server.close(() => {
    void pool.end().then(() => process.exit(0));
  });
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
