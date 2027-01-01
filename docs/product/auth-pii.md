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

## Social SSO (Owner preference)

Buttons on the site: **Google, Facebook, Instagram, Meta**.

`user_identities`: unique `(provider, provider_subject)`.

| UI button | `provider` | Developer app | Protocol |
| --- | --- | --- | --- |
| Google | `google` | Google Cloud OAuth client | OpenID Connect |
| Facebook | `facebook` | Meta for Developers app | Facebook Login (OAuth 2.0) |
| Instagram | `instagram` | **Same Meta app** | Facebook Login + Instagram scopes / IG user id |
| Meta | `meta` | **Same Meta app** | Meta Account / Facebook Login |

Instagram does not ship a separate consumer “Login with Instagram” stack like Google. The Instagram and Meta buttons use **one Meta app**. We still store `instagram` vs `facebook` vs `meta` so support can see which button the member used.

If Instagram/Meta returns **no email**, create the user with a placeholder encrypted display name and `email_verified_at = NULL`, then require the passwordless email verify before browse-as-member features that need email.

### Flow (PR-005)

1. `GET /api/v1/auth/oauth/:provider/start` → redirect to Google or Meta.
2. Callback with `state` (CSRF) → exchange code → upsert identity + encrypt email/name if present → Bearer + refresh cookie.
3. Link accounts only when the provider **verified** email matches an existing `email_hash`.

Owner secrets (never in git):

- `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`
- `META_OAUTH_APP_ID` / `META_OAUTH_APP_SECRET`
- Redirect URIs: `https://<api-host>/api/v1/auth/oauth/google/callback` and `.../oauth/meta/callback` (Facebook/IG/Meta share the Meta callback; `provider` is in `state`).

## API transport (unchanged)

Bearer access JWT (memory) + httpOnly refresh cookie on API host + `X-Requested-With: fetch` on refresh/logout.
