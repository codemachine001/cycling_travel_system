# API security and errors (PR-004+)

Owner questions before Express read routes. Locked for `apps/api`.

## 1. Are rate limit, XSS, and SQL injection in scope?

| Item | In PR-004 API? | How |
| --- | --- | --- |
| **Rate limit / throttle** | **Yes** | Global limiter on `/api/v1`. Auth endpoints get a **stricter** limit in PR-005. |
| **XSS** | **Partial on API; full on web** | API returns JSON only (not HTML). Security headers below. Markdown sanitise + CSP land with **PR-007** (`apps/web`). |
| **SQL injection** | **Yes** | `mysql2` **placeholders only** + Zod on every query/path/body. No string-concat SQL. |

Architecture already required CORS + a basic global rate limit in PR-004, and parameterized SQL. This note adds headers, request GUID, DB error log, and a standard error envelope.

---

## 2. Rate limit and `X-RateLimit-*`

**Algorithm:** fixed window per client IP (`X-Forwarded-For` first hop only when behind our ALB; else `req.socket.remoteAddress`). In-memory for local; Redis later if multi-task.

| Scope | Limit (v1) | Notes |
| --- | --- | --- |
| Global `/api/v1/*` | **120 requests / 60s / IP** | Includes reads |
| `GET /healthz` | **not counted** | Load balancer probes |
| `GET /readyz` | **30 / 60s / IP** | Avoid DB stampede |
| `POST /auth/email/*` and OAuth (PR-005) | **10 / 60s / IP** | Credential stuffing |

On **every** limited response:

```http
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1735123456
```

`X-RateLimit-Reset` is **Unix seconds** when the window ends.

When exceeded: **429**, `Retry-After: <seconds>`, same `X-RateLimit-*`, standard error `code: RATE_LIMITED`.

---

## 3. XSS (API vs website)

The API must **never** send HTML.

| Control | Where |
| --- | --- |
| `Content-Type: application/json; charset=utf-8` | All JSON responses |
| `X-Content-Type-Options: nosniff` | All responses |
| `X-Frame-Options: DENY` | API (no embedding) |
| Do not interpolate request strings into HTML | API has no HTML templates |
| JSON body size cap (`express.json({ limit: "32kb" })`) | API |
| Sanitize Markdown / rich text | **PR-007 web**, not PR-004 |
| CSP on Next.js | **PR-007 / PR-012** |

Reflected XSS via JSON is low risk if the browser only `JSON.parse`s. The web app must not `dangerouslySetInnerHTML` unsanitized API strings.

---

## 4. SQL injection

| Rule | Detail |
| --- | --- |
| Bind parameters | `conn.execute('SELECT … WHERE slug = ?', [slug])` only |
| Zod first | Slugs, `q`, `page`, `difficulty` parsed before SQL |
| Identifiers | Table/column names from **code constants**, never from the client |
| Errors | Driver errors map to `INTERNAL_ERROR` / `DB_UNAVAILABLE`. **Never** return SQL text or schema in the body |

---

## 5. `X-Request-Guid`

Every request gets a UUID v4.

1. If the client sends `X-Request-Guid` and it is a valid UUID (any RFC 4122 variant), **reuse** it.
2. Otherwise **generate** one.
3. Always set **response** header `X-Request-Guid: <guid>`.
4. Put the same value on `req.requestGuid` and in every error body (`error.requestGuid`).
5. Middleware order: GUID → rate limit → routes → error handler.

Support can match a client screenshot of `X-Request-Guid` to `api_error_logs.request_guid`.

---

## 6. DB error log

Table `api_error_logs` (migration `002_api_error_logs.sql`).

| Column | Role |
| --- | --- |
| `request_guid` CHAR(36) **PK** | Same as `X-Request-Guid` |
| `occurred_at` | When the handler failed |
| `method`, `path` | e.g. `GET`, `/api/v1/routes/sz-bay` |
| `status_code` | HTTP status written |
| `error_code` | Machine code (`NOT_FOUND`, …) |
| `message` | Safe message (same as client, or shorter) |
| `stack` | Server-only; **never** in HTTP body |
| `ip` | Client IP (no PII beyond address) |
| `user_id` | Nullable; set after auth exists |

Insert in the **error middleware** after the response is shaped. If insert fails, log to stderr; do not fail the client twice.

Duplicate GUID: `INSERT … ON DUPLICATE KEY UPDATE` the latest error (retries).

Do **not** log 4xx validation as optional noise? **Do log all 4xx/5xx** except 429 floods (log 429 at most once per window per IP in v1, or skip 429 bodies to protect the table). **v1: log 500s always; log 4xx except 429.**

---

## 7. Standard error body

Never send a raw `Error` stack. Always:

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
X-Request-Guid: 3d2c1a0b-4e5f-6789-abcd-ef0123456789
```

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Route not found",
    "requestGuid": "3d2c1a0b-4e5f-6789-abcd-ef0123456789"
  }
}
```

Success bodies stay `{ "data": … }` (and later `{ "data", "meta" }` for paging).

### Codes

| `error.code` | HTTP | When |
| --- | --- | --- |
| `VALIDATION_ERROR` | 400 | Zod fail (query/path/body) |
| `UNAUTHORIZED` | 401 | PR-005 |
| `FORBIDDEN` | 403 | PR-005 |
| `NOT_FOUND` | 404 | Unknown slug / path |
| `CONFLICT` | 409 | PR-005 duplicate identity |
| `RATE_LIMITED` | 429 | Throttle |
| `INTERNAL_ERROR` | 500 | Uncaught / bug |
| `DB_UNAVAILABLE` | 503 | MySQL down (`readyz` and handlers) |

`message` is safe for UI (bilingual later). No SQL, no file paths, no secrets.

### Framework throw

```ts
export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly httpStatus: number,
  ) {
    super(message);
  }
}

throw new AppError("NOT_FOUND", "Route not found", 404);
```

Express `error` middleware:

1. If `err` is `AppError`, use its code/status/message.
2. If Zod error → `VALIDATION_ERROR` 400.
3. Else → `INTERNAL_ERROR` 500 (log stack).
4. Set `X-Request-Guid`, JSON envelope, persist `api_error_logs` when required.

Route handlers **throw**; they do not `res.status(500).json` ad hoc.

---

## 8. Middleware order (PR-004)

1. Request GUID  
2. Security headers (`nosniff`, JSON content-type default)  
3. CORS (`WEB_ORIGIN`, credentials)  
4. JSON parser (32kb)  
5. Rate limit  
6. Routes  
7. 404 → `AppError NOT_FOUND`  
8. Error middleware (envelope + DB log)

---

## 9. Out of PR-004

- JWT / CSRF / SSO (PR-005)  
- Markdown sanitise (PR-007)  
- WAF / AWS WAF (PR-010/012)
