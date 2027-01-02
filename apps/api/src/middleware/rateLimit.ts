import type { NextFunction, Request, Response } from "express";
import { clientIp } from "../env.js";
import { AppError } from "../errors.js";

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(opts: {
  limit: number;
  windowMs?: number;
  skip?: (req: Request) => boolean;
}): (req: Request, res: Response, next: NextFunction) => void {
  const windowMs = opts.windowMs ?? 60_000;
  const buckets = new Map<string, Bucket>();
  let nextSweepAt = Date.now() + windowMs;

  const sweepExpired = (now: number): void => {
    for (const [k, b] of buckets) {
      if (now >= b.resetAt) buckets.delete(k);
    }
    nextSweepAt = now + windowMs;
  };

  return (req, res, next) => {
    if (opts.skip?.(req)) return next();
    const now = Date.now();
    if (now >= nextSweepAt || buckets.size > 10_000) {
      sweepExpired(now);
    }
    const key = clientIp(req);
    let bucket = buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    const remaining = Math.max(0, opts.limit - bucket.count);
    res.setHeader("X-RateLimit-Limit", String(opts.limit));
    res.setHeader("X-RateLimit-Remaining", String(remaining));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));
    if (bucket.count > opts.limit) {
      const retry = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retry));
      next(new AppError("RATE_LIMITED", "Too many requests"));
      return;
    }
    next();
  };
}
