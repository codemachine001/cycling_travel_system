# Auth and member PII (Owner 2026-12-21)

Locked for PR-005. Crypto helpers live in `packages/db/src/pii.ts` (API/server only).

## Encryption at rest

| Field | Storage |
| --- | --- |
| Email | AES-256-CBC, unique 16-byte IV → `email_ciphertext` + `email_iv` |
| Display name | AES-256-CBC, unique 16-byte IV → `display_name_ciphertext` + `display_name_iv` |
| Email search (support) | HMAC-SHA256 hex → `email_hash` `UNIQUE` |
| Password | optional bcrypt/argon2 `password_hash` (nullable) |
| Refresh token | hash in `refresh_tokens.token_hash` |

Keys (64 hex chars = 32 bytes), never in git:

- `PII_ENCRYPTION_KEY`
- `EMAIL_HASH_PEPPER`

Support lookup: normalize email → `hashEmail` → `SELECT * FROM users WHERE email_hash = ?` → decrypt that row only.

## Email signup without password — yes

Passwordless is the **default** email path:

1. User enters email (`POST /api/v1/auth/email/start`, purpose `signup` or `login`).
2. API stores `email_challenges.token_hash` (hash of a random token), expiry ~15 minutes.
3. Send a one-time link (or 6-digit code) to that address (SES later).
4. User opens link / submits code (`POST /api/v1/auth/email/verify`).
5. On success: set `email_verified_at`, encrypt email + display name, insert `user_identities` (`provider=email`), issue Bearer access JWT + refresh cookie. **No password.**

Same flow for returning users (`purpose=login`). Rate-limit start/verify.

Optional password remains a column for later; do not require it for v1 email signup.

## Social signup

`user_identities`: unique `(provider, provider_subject)`.

Providers in v1 schema: `email` | `google` | `apple` | `facebook` | `wechat`.

OAuth (PR-005+, needs Owner app IDs in secrets):

1. Browser → `GET /api/v1/auth/oauth/:provider/start`
2. Callback → upsert user: encrypt email if the provider returns one, `email_verified_at` if provider verified, identity row, session cookies.

Linking: if `email_hash` already exists, attach a new identity to that user after the provider proves the email (do not merge on unverified email).

## API transport (unchanged)

Bearer access JWT (memory) + httpOnly refresh cookie on API host + `X-Requested-With: fetch` on refresh/logout.
