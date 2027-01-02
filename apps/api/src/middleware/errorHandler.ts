import type { NextFunction, Request, Response } from "express";
import type { Db } from "../db.js";
import { AppError, type ErrorCode } from "../errors.js";
import { clientIp } from "../env.js";

export function notFound(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError("NOT_FOUND", "Not found"));
}

export function errorHandler(db: Db) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
    const appErr = AppError.fromUnknown(err);
    const requestGuid = req.requestGuid ?? "00000000-0000-4000-8000-000000000000";
    res.setHeader("X-Request-Guid", requestGuid);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(appErr.httpStatus).json({
      error: {
        code: appErr.code,
        message: appErr.message,
        requestGuid,
      },
    });

    void persistError(db, req, requestGuid, appErr, err);
  };
}

async function persistError(
  db: Db,
  req: Request,
  requestGuid: string,
  appErr: AppError,
  original: unknown,
): Promise<void> {
  if (appErr.code === "RATE_LIMITED" || appErr.code === "DB_UNAVAILABLE") return;
  const stack =
    original instanceof Error && appErr.code === "INTERNAL_ERROR"
      ? original.stack?.slice(0, 8000) ?? null
      : null;
  try {
    await db.execute(
      `INSERT INTO api_error_logs
        (request_guid, method, path, status_code, error_code, message, stack, ip, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON DUPLICATE KEY UPDATE
         occurred_at = CURRENT_TIMESTAMP(3),
         method = VALUES(method),
         path = VALUES(path),
         status_code = VALUES(status_code),
         error_code = VALUES(error_code),
         message = VALUES(message),
         stack = VALUES(stack),
         ip = VALUES(ip)`,
      [
        requestGuid,
        req.method,
        req.originalUrl?.slice(0, 512) ?? req.path,
        appErr.httpStatus,
        appErr.code satisfies ErrorCode,
        appErr.message.slice(0, 1024),
        stack,
        clientIp(req).slice(0, 45),
      ],
    );
  } catch (logErr) {
    console.error("[cts-api] failed to persist error log", logErr);
  }
}
