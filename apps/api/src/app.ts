import cors from "cors";
import express from "express";
import type { Db } from "./db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { createRateLimiter } from "./middleware/rateLimit.js";
import { requestGuid } from "./middleware/requestGuid.js";
import { securityHeaders } from "./middleware/securityHeaders.js";
import { catalogRouter } from "./routes/catalog.js";
import { healthRouter } from "./routes/health.js";

export function createApp(
  db: Db,
  opts?: { rateLimit?: number; readyzRateLimit?: number },
): express.Express {
  const app = express();
  if (process.env["TRUST_PROXY"] === "true") {
    app.set("trust proxy", 1);
  }

  const webOrigin = process.env["WEB_ORIGIN"] ?? "http://localhost:3000";
  const globalLimit = opts?.rateLimit ?? Number(process.env["API_RATE_LIMIT"] ?? 120);

  app.use(requestGuid);
  app.use(securityHeaders);
  app.use(
    cors({
      origin: webOrigin,
      credentials: true,
      allowedHeaders: [
        "Authorization",
        "Content-Type",
        "X-Requested-With",
        "X-Request-Guid",
      ],
      exposedHeaders: [
        "X-Request-Guid",
        "X-RateLimit-Limit",
        "X-RateLimit-Remaining",
        "X-RateLimit-Reset",
        "Retry-After",
      ],
    }),
  );
  app.use(express.json({ limit: "32kb" }));
  app.use(
    createRateLimiter({
      limit: globalLimit,
      skip: (req) =>
        req.method === "OPTIONS" ||
        req.path === "/api/v1/healthz" ||
        req.path === "/api/v1/readyz",
    }),
  );

  const v1 = express.Router();
  v1.use(healthRouter(db, { readyzRateLimit: opts?.readyzRateLimit }));
  v1.use(catalogRouter(db));
  app.use("/api/v1", v1);

  app.use(notFound);
  app.use(errorHandler(db));
  return app;
}
