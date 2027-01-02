import { Router } from "express";
import { asRows, type Db } from "../db.js";
import { AppError } from "../errors.js";
import { jsonResponse } from "../json.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import { asyncHandler } from "../asyncHandler.js";

export function healthRouter(
  db: Db,
  opts?: { readyzRateLimit?: number },
): Router {
  const router = Router();
  const readyLimit = createRateLimiter({
    limit: opts?.readyzRateLimit ?? Number(process.env["READYZ_RATE_LIMIT"] ?? 30),
  });

  router.get(
    "/healthz",
    (_req, res) => {
      jsonResponse(res, {
        ok: true,
        service: "cts-api",
        ts: new Date().toISOString(),
      });
    },
  );

  router.get(
    "/readyz",
    readyLimit,
    asyncHandler(async (_req, res) => {
      const [rows] = await db.query("SELECT 1 AS ok");
      if (asRows<{ ok: number }>(rows).length === 0) {
        throw new AppError("DB_UNAVAILABLE", "Database unavailable");
      }
      jsonResponse(res, { ok: true, db: "ok" });
    }),
  );

  return router;
}
