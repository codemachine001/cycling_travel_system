import { ZodError } from "zod";

export const ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
  "DB_UNAVAILABLE",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

const HTTP_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  DB_UNAVAILABLE: 503,
};

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly httpStatus: number;

  constructor(code: ErrorCode, message: string, httpStatus = HTTP_BY_CODE[code]) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.httpStatus = httpStatus;
  }

  static fromUnknown(err: unknown): AppError {
    if (err instanceof AppError) return err;
    if (err instanceof ZodError) {
      const first = err.issues[0];
      const msg = first ? `${first.path.join(".")}: ${first.message}` : "Invalid request";
      return new AppError("VALIDATION_ERROR", msg);
    }
    if (isDbUnavailable(err)) {
      return new AppError("DB_UNAVAILABLE", "Database unavailable");
    }
    return new AppError("INTERNAL_ERROR", "Internal server error");
  }
}

export function isDbUnavailable(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? String((err as { code?: string }).code) : "";
  return (
    code === "ECONNREFUSED" ||
    code === "PROTOCOL_CONNECTION_LOST" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    code === "ECONNRESET"
  );
}

export type ErrorBody = {
  error: { code: ErrorCode; message: string; requestGuid: string };
};
