import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function requestGuid(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header("x-request-guid")?.trim();
  const guid = incoming && UUID_RE.test(incoming) ? incoming : randomUUID();
  req.requestGuid = guid;
  res.setHeader("X-Request-Guid", guid);
  next();
}
